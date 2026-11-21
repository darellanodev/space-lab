"""Removes the animations from a binary FBX file (the game uses baked animations from JSON instead).

Usage: python tools/strip_fbx_animation.py <in.fbx> <out.fbx>

It works on the raw bytes of the FBX nodes, so the rest of the file stays exactly as it was:
- Deletes the objects AnimationStack, AnimationLayer, AnimationCurveNode and AnimationCurve.
- Deletes the connections that use them, and the "Takes" section.
Only needs Python 3 (no packages).
"""
import struct
import sys

REMOVE = {b'AnimationStack', b'AnimationLayer', b'AnimationCurveNode', b'AnimationCurve'}
MAGIC = b'Kaydara FBX Binary  \x00\x1a\x00'


class Node:
    def __init__(self, name, nprops, props, children):
        self.name = name
        self.nprops = nprops
        self.props = props  # raw bytes of the property list
        self.children = children


def read_nodes(data, pos, wide, stop):
    """Reads sibling nodes until a null record. Returns (nodes, position after the null record)."""
    head = 25 if wide else 13
    nodes = []
    while True:
        if pos + head > len(data):
            break
        if wide:
            end, nprops, plen, nlen = struct.unpack_from('<QQQB', data, pos)
        else:
            end, nprops, plen, nlen = struct.unpack_from('<IIIB', data, pos)
        if end == 0:
            return nodes, pos + head
        p = pos + head
        name = data[p:p + nlen]
        p += nlen
        props = data[p:p + plen]
        p += plen
        children = []
        if p < end:
            children, p = read_nodes(data, p, wide, end)
        nodes.append(Node(name, nprops, props, children))
        pos = end
    return nodes, pos


def first_ids(props, count):
    """Reads the first `count` properties when they are numbers / strings (enough for ids and connections)."""
    values = []
    p = 0
    for _ in range(count):
        if p >= len(props):
            break
        t = props[p:p + 1]
        p += 1
        if t == b'L':
            values.append(struct.unpack_from('<q', props, p)[0]); p += 8
        elif t == b'I':
            values.append(struct.unpack_from('<i', props, p)[0]); p += 4
        elif t == b'S':
            n = struct.unpack_from('<I', props, p)[0]; p += 4
            values.append(props[p:p + n]); p += n
        else:
            break
    return values


def write_node(node, offset, wide):
    head = 25 if wide else 13
    body = node.name + node.props
    p = offset + head + len(body)
    kids = b''
    for c in node.children:
        piece = write_node(c, p + len(kids), wide)
        kids += piece
    if node.children:
        kids += b'\x00' * head  # null record that ends the children
    end = p + len(kids)
    fmt = '<QQQB' if wide else '<IIIB'
    return struct.pack(fmt, end, node.nprops, len(node.props), len(node.name)) + body + kids


def main(src, dst):
    data = open(src, 'rb').read()
    assert data.startswith(MAGIC), 'Not a binary FBX file'
    version = struct.unpack_from('<I', data, 23)[0]
    wide = version >= 7500
    nodes, end_pos = read_nodes(data, 27, wide, len(data))
    footer = data[end_pos:]

    removed = set()
    for n in nodes:
        if n.name == b'Objects':
            keep = []
            for obj in n.children:
                if obj.name in REMOVE:
                    removed.add(first_ids(obj.props, 1)[0])
                else:
                    keep.append(obj)
            n.children = keep
    for n in nodes:
        if n.name == b'Connections':
            n.children = [c for c in n.children if not (set(first_ids(c.props, 3)[1:3]) & removed)]
        if n.name == b'Takes':
            n.children = []

    out = bytearray(data[:27])
    for n in nodes:
        out += write_node(n, len(out), wide)
    out += b'\x00' * (25 if wide else 13)
    out += footer
    open(dst, 'wb').write(out)
    print(f'{len(data) / 1e6:.2f} MB -> {len(out) / 1e6:.2f} MB (removed {len(removed)} animation objects)')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
