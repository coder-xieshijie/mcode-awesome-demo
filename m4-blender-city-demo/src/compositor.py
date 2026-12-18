"""后期合成：辉光 + 雾晕、镜头畸变、RGB 曲线。"""
import bpy

from util import sock


def setup_compositor(scene):
    scene.render.use_compositing = True
    tree = bpy.data.node_groups.new("Compositor", "CompositorNodeTree")
    tree.interface.new_socket(name="Image", in_out='OUTPUT', socket_type='NodeSocketColor')
    scene.compositing_node_group = tree
    n, lk = tree.nodes, tree.links
    rl = n.new("CompositorNodeRLayers")
    out = n.new("NodeGroupOutput")

    def glare(kind, **vals):
        # 5.2 里类型与质量是菜单套接字
        g = n.new("CompositorNodeGlare")
        sock(g, "Type").default_value = kind
        sock(g, "Quality").default_value = 'Medium'
        for k, v in vals.items():
            sock(g, k).default_value = v
        return g

    bloom = glare('Bloom', **{"Threshold": 1.0, "Strength": 1.0, "Saturation": 1.0, "Size": 0.5})
    fog = glare('Fog Glow', **{"Threshold": 1.0, "Strength": 0.35, "Saturation": 1.0, "Size": 0.5})
    lens = n.new("CompositorNodeLensdist")
    sock(lens, "Distortion").default_value = 0.02
    sock(lens, "Dispersion").default_value = 0.08
    curves = n.new("CompositorNodeCurveRGB")
    cm = curves.mapping
    cm.curves[3].points.new(0.25, 0.17)
    cm.curves[3].points.new(0.75, 0.85)
    cm.curves[0].points.new(0.5, 0.53)
    cm.curves[2].points.new(0.5, 0.47)
    cm.update()
    lk.new(rl.outputs[0], sock(bloom, "Image"))
    lk.new(sock(bloom, "Image", out=True), sock(fog, "Image"))
    lk.new(sock(fog, "Image", out=True), sock(lens, "Image"))
    lk.new(sock(lens, "Image", out=True), sock(curves, "Image"))
    lk.new(sock(curves, "Image", out=True), out.inputs[0])
    return tree
