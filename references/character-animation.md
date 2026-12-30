# Character performance

Give each character a role, a target and a visible change of mind. Use the existing actor rig in engine/people.js. Start with a readable silhouette and a resting pose. Decide where the eyes should look before introducing a gesture.

- A signaler looks down the line, raises a hand and follows the approaching vehicle with their head. Use the cue word to time the peak of the gesture.
- A driver leans toward a control, fixes their gaze on it, reaches, grips and releases. Derive the hand target from the same pivot angle and handle length as the control. Convert world contacts to the rig's local space.
- A boarding character transfers weight onto a planted foot. Stagger the other foot, support hand and torso. Let the body settle before the next task. Check the step height and actual hand contact in profile.

Use eyelid movement, gaze, brows and small head turns before broad arm motion. Avoid matching blinks across the cast. Check pupils on the widest expression, wrists during grip, elbows near walls and the waist when leaning. Review exits through the moving camera. In the train example a sideways exit put the helmet through the lens. A step back kept the throttle visible.

`dress()` in engine/clothes.js gives a reflective vest, cap or helmet, gloves and radio. `hold(actor, side, lever.grip)` keeps a closed hand on a control at every angle and says in the console when the arm is too short. Inspect approach and release anyway.
