"""Run with Blender in background mode on a scratch copy. No files are saved."""
import math
import bpy

scene = bpy.context.scene
camera = scene.camera
assert camera is not None
assert not bpy.data.libraries and not bpy.data.texts
assert not bpy.utils.blend_paths()
assert scene.render.filepath.startswith("//")

for screen in bpy.data.screens:
    for area in screen.areas:
        for space in area.spaces:
            if space.type == "FILE_BROWSER" and space.params:
                assert space.params.directory == b"//", "Check stored browser path"

assert len(bpy.data.meshes) > 1
assert scene.frame_start == 1 and scene.frame_end in (86, 100)
assert scene.render.fps == 20
positions = []
angles = []
for number in range(scene.frame_start, scene.frame_end + 1):
    scene.frame_set(number)
    for obj in scene.objects:
        assert all(math.isfinite(x) for row in obj.matrix_world for x in row), obj.name
    positions.append(camera.matrix_world.translation.copy())
    angles.append(camera.matrix_world.to_quaternion())

distance = (positions[-1] - positions[0]).length * scene.unit_settings.scale_length
angle = math.degrees(angles[0].rotation_difference(angles[-1]).angle)
assert distance > 1 and 10 < angle < 350, "Check the camera path"
print(f"Checked {len(positions)} frames. Camera displacement {distance:.2f} m, rotation {angle:.1f} degrees.")
