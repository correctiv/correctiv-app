// The serializer in `code.js`, run on invented node objects.
//
// `code.js` cannot import anything and needs the Plugin API to start, so the pure region
// between the `read-serializer` markers is cut out of the file and evaluated here. That
// keeps the test on the code that ships rather than on a copy of it.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(HERE, '..', 'code.js'), 'utf8');
const region = /\/\/ <read-serializer>\n([\s\S]*?)\/\/ <\/read-serializer>/.exec(source);
if (!region) throw new Error('read-serializer markers not found in code.js');

const { serializeSelection } = new Function(`${region[1]}\nreturn { serializeSelection };`)() as {
  serializeSelection: (roots: unknown[], env: unknown, limits?: unknown) => Promise<any>;
};

const MIXED = Symbol('mixed');
const VARIABLES: Record<string, string> = { 'v:1': 'color/brand' };

function env() {
  return {
    mixed: MIXED,
    variableName: async (id: string) => VARIABLES[id],
  };
}

const solid = (r: number, g: number, b: number, extra = {}) => ({
  type: 'SOLID',
  color: { r, g, b },
  ...extra,
});

function frame(over: Record<string, unknown> = {}) {
  return {
    id: '1:1',
    name: 'Sample card',
    type: 'FRAME',
    absoluteBoundingBox: { x: 10, y: 20, width: 320.456, height: 80 },
    layoutMode: 'VERTICAL',
    layoutWrap: 'NO_WRAP',
    paddingTop: 8,
    paddingRight: 16,
    paddingBottom: 8,
    paddingLeft: 16,
    itemSpacing: 4,
    counterAxisSpacing: null,
    primaryAxisAlignItems: 'MIN',
    counterAxisAlignItems: 'CENTER',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'FIXED',
    cornerRadius: 12,
    clipsContent: true,
    opacity: 1,
    fills: [solid(1, 0, 0.5)],
    strokes: [],
    effects: [],
    children: [],
    ...over,
  };
}

describe('serializeSelection', () => {
  it('reads box, auto layout, radius, clipping', async () => {
    const out = await serializeSelection([frame()], env());
    const node = out.roots[0];
    expect(node).toMatchObject({ id: '1:1', name: 'Sample card', type: 'FRAME' });
    expect(node.box).toEqual({ x: 10, y: 20, width: 320.46, height: 80 });
    expect(node.layout).toMatchObject({
      direction: 'VERTICAL',
      padding: { top: 8, right: 16, bottom: 8, left: 16 },
      gap: 4,
      primaryAlign: 'MIN',
      counterAlign: 'CENTER',
      primarySizing: 'AUTO',
      counterSizing: 'FIXED',
    });
    expect(node.cornerRadius).toBe(12);
    expect(node.clipsContent).toBe(true);
    expect(node.opacity).toBeUndefined();
    expect(out.truncated).toBe(false);
  });

  it('resolves fills to hex and names a bound variable', async () => {
    const bound = frame({
      fills: [solid(0, 1, 0, { boundVariables: { color: { type: 'VARIABLE_ALIAS', id: 'v:1' } } })],
    });
    const out = await serializeSelection([bound], env());
    expect(out.roots[0].fills).toEqual([
      { type: 'SOLID', hex: '#00ff00', variable: 'color/brand' },
    ]);
  });

  it('treats an unknown variable as unbound, and reports mixed corner radii', async () => {
    const odd = frame({
      cornerRadius: MIXED,
      topLeftRadius: 1,
      topRightRadius: 2,
      bottomRightRadius: 3,
      bottomLeftRadius: 4,
      fills: [
        solid(0, 0, 0, { boundVariables: { color: { type: 'VARIABLE_ALIAS', id: 'gone' } } }),
      ],
    });
    const out = await serializeSelection([odd], env());
    expect(out.roots[0].fills[0].variable).toBeUndefined();
    expect(out.roots[0].cornerRadius).toEqual({
      topLeft: 1,
      topRight: 2,
      bottomRight: 3,
      bottomLeft: 4,
    });
  });

  it('reads strokes, effects and a visible-false flag', async () => {
    const out = await serializeSelection(
      [
        frame({
          visible: false,
          opacity: 0.5,
          strokes: [solid(0, 0, 0)],
          strokeAlign: 'INSIDE',
          strokeWeight: 2,
          effects: [
            {
              type: 'DROP_SHADOW',
              radius: 4,
              spread: 0,
              offset: { x: 0, y: 2 },
              color: { r: 0, g: 0, b: 0, a: 0.25 },
            },
          ],
        }),
      ],
      env(),
    );
    const node = out.roots[0];
    expect(node.visible).toBe(false);
    expect(node.opacity).toBe(0.5);
    expect(node.stroke).toEqual({ align: 'INSIDE', weight: 2 });
    expect(node.effects[0]).toMatchObject({
      type: 'DROP_SHADOW',
      radius: 4,
      hex: '#000000',
      opacity: 0.25,
    });
  });

  it('reads text: characters, font, size, line height and spacing in both units', async () => {
    const text = {
      id: '1:2',
      name: 'Sample title',
      type: 'TEXT',
      x: 0,
      y: 0,
      width: 100,
      height: 24,
      characters: 'Hello',
      fontName: { family: 'Sample Sans', style: 'Semi Bold' },
      fontSize: 20,
      lineHeight: { unit: 'PIXELS', value: 30 },
      letterSpacing: { unit: 'PERCENT', value: 5 },
      textCase: 'UPPER',
      textAlignHorizontal: 'LEFT',
      textAlignVertical: 'TOP',
      textAutoResize: 'HEIGHT',
      fills: [solid(0.2, 0.2, 0.2)],
      layoutSizingHorizontal: 'FILL',
    };
    const out = await serializeSelection([text], env());
    const node = out.roots[0];
    expect(node.box).toEqual({ x: 0, y: 0, width: 100, height: 24 });
    expect(node.text).toMatchObject({
      characters: 'Hello',
      font: { family: 'Sample Sans', style: 'Semi Bold' },
      weight: 600,
      size: 20,
      lineHeight: { px: 30, percent: 150 },
      letterSpacing: { percent: 5, px: 1 },
      textCase: 'UPPER',
    });
    expect(node.layout.sizingHorizontal).toBe('FILL');
  });

  it('keeps auto line height as a flag and mixed text as the word', async () => {
    const text = {
      id: '1:3',
      name: 'Sample mixed',
      type: 'TEXT',
      characters: 'ab',
      fontName: MIXED,
      fontSize: MIXED,
      lineHeight: { unit: 'AUTO' },
      letterSpacing: MIXED,
      textCase: MIXED,
    };
    const out = await serializeSelection([text], env());
    expect(out.roots[0].text).toMatchObject({
      font: 'mixed',
      size: 'mixed',
      lineHeight: { auto: true },
      letterSpacing: 'mixed',
      textCase: 'mixed',
    });
    expect(JSON.stringify(out)).not.toContain('Symbol');
  });

  it('marks an image fill by hash and carries no bytes', async () => {
    const out = await serializeSelection(
      [frame({ fills: [{ type: 'IMAGE', imageHash: 'abc123', scaleMode: 'FILL' }] })],
      env(),
    );
    expect(out.roots[0].fills).toEqual([{ type: 'IMAGE', imageHash: 'abc123', scaleMode: 'FILL' }]);
  });

  it('cuts at the depth limit and says so', async () => {
    const leaf = frame({ id: '3:3', name: 'Leaf' });
    const mid = frame({ id: '2:2', name: 'Mid', children: [leaf] });
    const top = frame({ children: [mid] });
    const out = await serializeSelection([top], env(), { maxDepth: 1 });
    expect(out.truncated).toBe(true);
    expect(out.truncation).toEqual({ depth: true, nodes: false });
    expect(out.roots[0].children[0].children).toBeUndefined();
    expect(out.roots[0].children[0].childrenOmitted).toBe(1);
  });

  it('cuts at the node limit and says so', async () => {
    const kids = [1, 2, 3, 4, 5].map((n) => frame({ id: `9:${n}`, name: `Kid ${n}` }));
    const out = await serializeSelection([frame({ children: kids })], env(), { maxNodes: 3 });
    expect(out.nodeCount).toBe(3);
    expect(out.truncation.nodes).toBe(true);
    expect(out.roots[0].children).toHaveLength(2);
    expect(out.roots[0].childrenOmitted).toBe(3);
  });
});
