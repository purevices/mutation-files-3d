# Mutation Files

A genetics lesson staged as a Persona 5 fan scene. You walk into a 3D train station, pick a mode and let three characters explain how DNA changes.

### [Play it in your browser](https://purevices.github.io/mutation-files-3d/)

<img src="docs/menu.jpg" alt="The menu: Story Mode, Energizer and Credits in cut-out letters beside a 3D character" width="820">

## Modes

- **Story Mode.** Two chapters, *Genetic Mutation* and *How Mutations Form*. They cover bases, genes, copying errors, substitutions, insertions, deletions and sickle cell disease.
- **Energizer.** Five true-or-false questions, each with a short explanation.
- **Credits.** The team behind the presentation.

<table>
  <tr>
    <td width="50%"><img src="docs/chapter.jpg" alt="Chapter 1 title card, Genetic Mutation, on a red band"></td>
    <td width="50%"><img src="docs/story.jpg" alt="Queen explaining the four DNA bases, with A, T, C and G shown beside her"></td>
  </tr>
</table>

## Controls

| Key            | Does                      |
| -------------- | ------------------------- |
| Arrow keys     | Move and choose           |
| Enter or Space | Continue                  |
| T / F          | Answer in the Energizer   |
| Esc            | Back to the menu          |

You can also click everything.

## Run it yourself

It's plain JavaScript with [Three.js](https://threejs.org/) included, so there's no build step. Browsers block 3D files opened straight from a folder, so start a small server in the project folder:

```sh
npx serve
```

## Credits

Made for a science class. The 3D models of Ren, Ann, Akechi and Morgana are by oscar3dmodel ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Passion One and Patrick Hand are used under the Open Font License. Persona 5, its logo, characters and music belong to Atlus and SEGA. This is a fan project and isn't connected to them.
