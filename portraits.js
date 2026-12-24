import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Horizontal sections describe the silhouette from the chin to the crown.
// Each ring has its own front and back depth, width and lateral offset.
const cache = new Map();
function sculpture(build) {
  const pieces = [];
  function add(geo, color) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute("uv");
    const rgb = new T.Color(color),
      colors = [];
    for (let i = 0; i < g.attributes.position.count; i++)
      colors.push(rgb.r, rgb.g, rgb.b);
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    pieces.push(g);
  }
  function loft(color, rows, sides = 12, power = 0.84) {
    const pos = [],
      indices = [];
    rows.forEach(([y, width, front, back, x = 0], j) => {
      for (let k = 0; k < sides; k++) {
        const angle = (k * Math.PI * 2) / sides;
        const curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), power);
        pos.push(
          x + width * curve(Math.sin(angle)),
          y,
          (front + back) / 2 + ((front - back) / 2) * curve(Math.cos(angle)),
        );
        const a = j * sides + k,
          b = j * sides + ((k + 1) % sides);
        if (j) indices.push(a - sides, b - sides, a, a, b - sides, b);
      }
    });
    const end = (rows.length - 1) * sides;
    for (let k = 1; k < sides - 1; k++)
      indices.push(0, k + 1, k, end, end + k, end + k + 1);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(geo, color);
  }
  function oval(color, x, y, z, w, h, d) {
    add(
      new T.SphereGeometry(1, 10, 7).scale(w, h, d).translate(x, y, z),
      color,
    );
  }
  function strip(color, points) {
    const pos = [];
    for (let i = 1; i < points.length; i++) {
      const edge = ([x, y, z, r]) => [
        [x, y + r, z],
        [x, y - r, z],
      ];
      const [a, b] = edge(points[i - 1]),
        [c, d] = edge(points[i]);
      pos.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    // Both mirrored sides face the same way.
    const normals = geo.attributes.normal;
    for (let j = 0; j < normals.count; j++) normals.setXYZ(j, 0, 0, 1);
    add(geo, color);
  }
  function panel(color, vertices) {
    const g = new T.BufferGeometry();
    g.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices.flat(), 3),
    );
    const idx = [];
    for (let k = 2; k < vertices.length; k++) idx.push(0, k - 1, k);
    g.setIndex(idx);
    g.computeVertexNormals();
    add(g, color);
  }
  function cord(color, path, radius) {
    const line = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
    add(new T.TubeGeometry(line, path.length * 3, radius, 6), color);
  }
  build(loft, oval, strip, panel, cord);
  const geo = mergeGeometries(pieces);
  for (const g of pieces) g.dispose();
  return geo;
}
const finish = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.88,
  side: T.DoubleSide,
});
const skins = [
  0xe6b18c, 0xf3c4a4, 0xc48c6e, 0xf3cbb0, 0xe6ac90, 0xd09a7a, 0xdca17b,
];
const hairColors = [
  0x201d22, 0x3b2725, 0x1f2026, 0x432c24, 0x241f23, 0x272220, 0x393737,
];
export function portrait(head, i) {
  const boss = i === 6,
    long = i === 1 || i === 4,
    bun = i === 3;
  const skin = skins[i],
    hair = hairColors[i],
    brow = boss ? 0x382e2b : hair;
  const shade = (v) => new T.Color(skin).multiplyScalar(v).getHex();
  if (!cache.has(i))
    cache.set(
      i,
      sculpture((loft, oval, strip) => {
        const jaw = boss ? 0.136 : long || bun ? 0.095 : 0.117;
        loft(
          skin,
          [
            [-0.198, 0.042, 0.122, 0.038],
            [-0.176, 0.077, 0.144, -0.018],
            [-0.133, jaw, 0.149, -0.08],
            [-0.085, 0.139, 0.155, -0.119],
            [-0.046, 0.153, 0.157, -0.143],
            [-0.017, 0.155, 0.143, -0.16],
            [0.012, 0.158, 0.161, -0.167],
            [0.085, 0.154, 0.15, -0.164],
            [0.147, 0.128, 0.109, -0.13],
            [0.19, 0.055, 0.045, -0.069],
          ],
          16,
          0.77,
        );
        // Bridge, alae, underplane and two planes of the lips.
        loft(
          skin,
          [
            [-0.085, 0.018, 0.168, 0.143],
            [-0.074, 0.031, 0.192, 0.137],
            [-0.059, 0.021, 0.204, 0.134],
            [-0.016, 0.014, 0.171, 0.129],
            [0.02, 0.017, 0.156, 0.137],
          ],
          8,
        );
        for (const side of [-1, 1]) {
          const x = (v) => side * v;
          oval(shade(0.82), x(0.024), -0.073, 0.17, 0.013, 0.011, 0.014);
          oval(0x743f35, x(0.02), -0.08, 0.178, 0.006, 0.0028, 0.004);
          oval(skin, x(0.154), -0.039, -0.01, 0.027, 0.049, 0.022);
          oval(shade(0.62), x(0.165), -0.037, 0.004, 0.011, 0.031, 0.011);
          // Eye socket, whites, irises, upper lid and expression.
          const slant = boss ? 0.012 : long || bun ? 0.002 : 0.005;
          const eye = (y, r, z) => [
            [x(0.023), y - 0.003, z, r * 0.16],
            [x(0.054), y, z + 0.004, r],
            [x(0.078), y + 0.001, z + 0.001, r * 0.9],
            [x(0.105), y + slant * 0.6, z - 0.012, 0.0007],
          ];
          strip(shade(0.64), eye(-0.015, 0.022, 0.147));
          strip(0xf4e6d8, eye(-0.023, 0.0105, 0.153));
          oval(0x382523, x(0.061), -0.022, 0.157, 0.011, 0.011, 0.004);
          oval(0x1b191c, x(0.061), -0.022, 0.161, 0.0065, 0.007, 0.002);
          oval(0xfff5df, x(0.058), -0.019, 0.163, 0.0022, 0.0022, 0.001);
          strip(0x392829, [
            [x(0.022), -0.026, 0.155, 0.001],
            [x(0.052), -0.012, 0.161, 0.0028],
            [x(0.081), -0.012, 0.157, 0.003],
            [x(0.108), -0.016 + slant * 0.5, 0.144, 0.001],
          ]);
          strip(shade(0.68), [
            [x(0.032), -0.035, 0.156, 0.0006],
            [x(0.063), -0.041, 0.154, 0.002],
            [x(0.099), -0.035, 0.137, 0.0003],
          ]);
          strip(brow, [
            [x(0.019), boss ? 0.009 : 0.012, 0.164, boss ? 0.006 : 0.003],
            [
              x(0.044),
              boss ? 0.012 : 0.017,
              0.166,
              boss ? 0.01 : long || bun ? 0.005 : 0.007,
            ],
            [x(0.091), 0.016 + slant, 0.152, boss ? 0.006 : 0.004],
            [x(0.124), 0.014, 0.122, 0.001],
          ]);
          if (boss)
            strip(shade(0.64), [
              [x(0.014), 0.013, 0.165, 0.001],
              [x(0.022), 0.046, 0.16, 0.001],
            ]);
        }
        const lip = long || bun ? 0xab5650 : 0xad6855;
        strip(lip, [
          [-0.05, -0.121, 0.146, 0.001],
          [-0.014, -0.113, 0.155, 0.006],
          [0, -0.115, 0.156, 0.004],
          [0.014, -0.113, 0.155, 0.006],
          [0.05, -0.121, 0.146, 0.001],
        ]);
        strip(0x74433b, [
          [-0.051, -0.122, 0.147, 0.002],
          [0, -0.12, 0.159, 0.0028],
          [0.051, -0.122, 0.147, 0.002],
        ]);
        strip(0xca8872, [
          [-0.039, -0.122, 0.151, 0.001],
          [0, -0.128, 0.157, 0.005],
          [0.039, -0.122, 0.151, 0.001],
        ]);
        strip(shade(0.67), [
          [-0.027, -0.145, 0.15, 0.001],
          [0, -0.146, 0.153, 0.002],
          [0.027, -0.145, 0.15, 0.001],
        ]);
        // Asymmetric swept crown with tapered locks and temples.
        const part = [-0.043, 0.012, -0.077, 0.046, -0.015, 0.067, -0.063][i];
        loft(
          hair,
          [
            [-0.15, 0.098, -0.067, -0.143],
            [-0.068, 0.156, -0.028, -0.18],
            [0.033, 0.169, 0.075, -0.185],
            [0.095, 0.175, 0.158, -0.174],
            [0.158, 0.153, 0.154, -0.136],
            [0.207, 0.105, 0.117, -0.077, -part * 0.32],
            [0.225, 0.039, 0.059, -0.025, -part * 0.54],
          ],
          16,
        );
        for (const s of [-1, 1]) {
          const highlight = new T.Color(hair).multiplyScalar(1.45).getHex();
          const edge = 0.153 * s,
            span = edge - part;
          loft(
            hair,
            [
              [-0.032, 0.009, 0.056, 0.027, edge],
              [0.04, 0.022, 0.101, -0.04, edge],
              [0.127, 0.035, 0.124, -0.056, edge * 0.88],
            ],
            8,
          );
          for (let j = 0; j < 5; j++) {
            const f = (j + 0.55) / 5,
              tip = part + span * f;
            const low =
              (boss || bun
                ? 0.108
                : long
                  ? 0.112 - f * 0.08
                  : i === 0 || i === 5
                    ? 0.038
                    : 0.061) -
              (long ? 0.012 : 0.028) * Math.sin(f * Math.PI) +
              (long ? 0.004 : 0.012) * Math.sin(4 * j + i);
            const z = 0.172 - 0.056 * f * f + 0.008 * Math.sin(i + j);
            loft(
              j === 3 ? highlight : hair,
              [
                [low, 0.001, z, z - 0.006, tip + s * (long ? 0.026 : 0.012)],
                [low + 0.031, 0.03, z + 0.008, z - 0.047, tip - s * 0.012],
                [
                  0.151,
                  0.042,
                  z + 0.009,
                  z - 0.06,
                  (part + span * f * 0.88) * 0.91 - 0.004,
                ],
                [
                  0.189,
                  0.043,
                  0.136 - f * 0.053,
                  0.004,
                  (part + span * f * 0.72) * 0.8 - 0.006,
                ],
                [0.211, 0.018, 0.074, -0.016, (part + span * f * 0.55) * 0.72],
              ],
              8,
            );
          }
          if (long)
            loft(
              hair,
              [
                [-0.35, 0.009, -0.044, -0.08, s * 0.159],
                [-0.24, 0.037, 0.03, -0.099, s * 0.157],
                [-0.015, 0.024, 0.079, -0.091, s * 0.155],
                [0.12, 0.014, 0.09, -0.055, s * 0.145],
              ],
              10,
            );
        }
        if (long)
          loft(
            hair,
            [
              [-0.34, 0.134, -0.097, -0.165],
              [-0.18, 0.172, -0.054, -0.2],
              [0.064, 0.166, -0.061, -0.168],
            ],
            12,
          );
        if (bun) oval(hair, 0, 0.147, -0.16, 0.095, 0.096, 0.088);
      }),
    );
  head.add(new T.Mesh(cache.get(i), finish));
}
// Outfits use the same shoulder and wrist coordinates in seated and walking rigs.
const shade = (color, k) => new T.Color(color).multiplyScalar(k).getHex();
export function dress(body, i, base, uniform) {
  const boss = i === 6,
    tailored = boss || uniform,
    down = !uniform && (i === 1 || i === 5);
  const hood = !uniform && (i === 0 || i === 2);
  const color = uniform
    ? 0x343e52
    : [0x50647d, 0x38434c, 0x697864, 0xceb99d, 0x6a4750, 0x887867, 0x25303b][i];
  const key = uniform ? "uniform" : "outfit" + i;
  const trim = shade(color, 0.67),
    light = shade(color, 1.23);
  if (!cache.has(key))
    cache.set(
      key,
      sculpture((loft, oval, strip, panel, cord) => {
        const shirt = 0xe2e4df;
        const torso = [
          [-0.028, 0.167, 0.114, -0.126],
          [0.018, 0.178, 0.119, -0.128],
          [0.052, 0.18, 0.126, -0.129],
          [0.12, 0.169, 0.118, -0.122],
          [0.215, 0.17, 0.117, -0.123],
          [0.31, 0.186, 0.132, -0.13],
          [0.38, 0.203, 0.14, -0.128],
          [0.421, 0.217, 0.12, -0.115],
          [0.468, 0.207, 0.09, -0.094],
          [0.487, 0.169, 0.082, -0.088],
          [0.513, 0.098, 0.069, -0.081],
          [0.524, 0.065, 0.061, -0.067],
        ];
        if (down) {
          // One continuous shell with slightly recessed seams at each quilt line.
          const rows = [[-0.025, 0.18, 0.126, -0.14]];
          for (let j = 0; j < 4; j++) {
            const y = j * 0.108,
              w = 0.185 + j * 0.005,
              d = 0.139 + j * 0.002;
            rows.push(
              [y, w - 0.009, d - 0.009, -d + 0.012],
              [y + 0.012, w, d, -d],
              [y + 0.06, w + 0.006, d + 0.009, -d - 0.003],
              [y + 0.095, w, d, -d],
            );
          }
          rows.push(
            [0.431, 0.201, 0.129, -0.132],
            [0.46, 0.209, 0.11, -0.119],
            [0.487, 0.175, 0.092, -0.108],
            [0.508, 0.115, 0.082, -0.085],
            [0.529, 0.069, 0.066, -0.067],
          );
          loft(color, rows, 20);
          loft(
            trim,
            [
              [0.46, 0.109, 0.092, -0.102],
              [0.51, 0.102, 0.087, -0.106],
              [0.567, 0.084, 0.079, -0.084],
            ],
            20,
          );
          for (const s of [-1, 1]) {
            const path = [
              [s * 0.009, -0.009, 0.14],
              [s * 0.009, 0.18, 0.155],
              [s * 0.01, 0.36, 0.158],
              [s * 0.015, 0.441, 0.13],
              [s * 0.054, 0.5, 0.088],
              [s * 0.059, 0.552, 0.055],
            ];
            cord(trim, path, 0.006);
            cord(
              0x938d83,
              path.map(([x, y, z]) => [x - s * 0.004, y, z + 0.003]),
              0.0016,
            );
            cord(
              trim,
              [
                [s * 0.144, 0.185, 0.113],
                [s * 0.12, 0.134, 0.132],
                [s * 0.098, 0.086, 0.138],
              ],
              0.003,
            );
          }
          loft(
            0x282f35,
            [
              [0.413, 0.009, 0.151, 0.147],
              [0.439, 0.011, 0.143, 0.14],
            ],
            6,
          );
        } else loft(color, torso, 20);
        if (tailored) {
          // Follow the chest curvature with separate shirt and folded lapel panels.
          loft(
            shirt,
            [
              [0.505, 0.077, 0.081, -0.082],
              [0.543, 0.067, 0.069, -0.07],
              [0.553, 0.063, 0.064, -0.065],
            ],
            18,
          );
          const front = [
            [0.213, 0.001, 0.123],
            [0.31, 0.035, 0.139],
            [0.38, 0.052, 0.145],
            [0.435, 0.067, 0.126],
            [0.486, 0.071, 0.095],
            [0.53, 0.062, 0.072],
          ];
          for (const s of [-1, 1]) {
            const point = (x, y, z) => [s * x, y, z];
            for (let k = 1; k < front.length; k++) {
              const [y, w, z] = front[k - 1],
                [Y, W, Z] = front[k];
              panel(shirt, [
                point(0, y, z),
                point(w, y, z - 0.004),
                point(W, Y, Z - 0.004),
                point(0, Y, Z),
              ]);
            }
            const fold = shade(color, 1.38);
            panel(fold, [
              point(0.001, 0.21, 0.126),
              point(0.036, 0.31, 0.141),
              point(0.053, 0.38, 0.148),
              point(0.112, 0.38, 0.128),
            ]);
            panel(fold, [
              point(0.053, 0.38, 0.148),
              point(0.07, 0.438, 0.123),
              point(0.133, 0.416, 0.106),
              point(0.112, 0.38, 0.128),
            ]);
            panel(light, [
              point(0.069, 0.435, 0.125),
              point(0.063, 0.525, 0.075),
              point(0.123, 0.456, 0.089),
              point(0.102, 0.427, 0.116),
            ]);
            panel(0xf7f5ec, [
              point(0.012, 0.49, 0.104),
              point(0.061, 0.55, 0.059),
              point(0.073, 0.486, 0.09),
              point(0.045, 0.428, 0.136),
            ]);
            panel(0xc0c6c4, [
              point(0.012, 0.49, 0.104),
              point(0, 0.552, 0.068),
              point(0.061, 0.55, 0.059),
            ]);
            cord(
              trim,
              [
                point(0.134, 0.105, 0.094),
                point(0.106, 0.11, 0.109),
                point(0.062, 0.115, 0.121),
              ],
              0.004,
            );
          }
          loft(
            boss ? 0x743e35 : 0x334768,
            [
              [0.232, 0.004, 0.134, 0.127],
              [0.314, 0.023, 0.15, 0.139],
              [0.382, 0.018, 0.156, 0.139],
              [0.447, 0.012, 0.13, 0.117],
              [0.474, 0.022, 0.12, 0.101],
              [0.485, 0.019, 0.109, 0.094],
            ],
            8,
          );
          for (let j = 0; j < 2; j++)
            oval(0x151a21, 0, 0.116 + j * 0.086, 0.122, 0.008, 0.008, 0.004);
          cord(
            trim,
            [
              [0, 0.206, 0.123],
              [0.003, 0.125, 0.123],
              [0.005, -0.019, 0.124],
            ],
            0.002,
          );
          // Clipped staff badge with a thin border and two printed lines.
          const badge = (x, y) => [x, y, 0.167 - x * 0.36];
          panel(0xc4c2b7, [
            badge(0.086, 0.329),
            badge(0.163, 0.329),
            badge(0.163, 0.36),
            badge(0.086, 0.36),
          ]);
          for (const y of [0.34, 0.35])
            cord(
              0x394853,
              [
                [0.095, y, 0.135],
                [
                  0.095 + (y > 0.34 ? 0.05 : 0.033),
                  y,
                  y > 0.34 ? 0.117 : 0.123,
                ],
              ],
              0.0016,
            );
        } else if (!down) {
          loft(
            trim,
            [
              [-0.031, 0.171, 0.118, -0.132],
              [0.009, 0.179, 0.123, -0.131],
              [0.013, 0.175, 0.119, -0.132],
            ],
            20,
          );
          if (hood) {
            loft(
              color,
              [
                [0.319, 0.054, -0.112, -0.161],
                [0.382, 0.141, -0.095, -0.19],
                [0.47, 0.159, -0.041, -0.174],
                [0.532, 0.12, 0.004, -0.118],
                [0.546, 0.079, 0.001, -0.09],
              ],
              18,
            );
            for (const s of [-1, 1]) {
              cord(
                light,
                [
                  [s * 0.003, 0.466, 0.113],
                  [s * 0.066, 0.485, 0.088],
                  [s * 0.102, 0.519, 0.006],
                  [s * 0.081, 0.531, -0.106],
                ],
                0.021,
              );
              cord(
                0xc9c7be,
                [
                  [s * 0.046, 0.478, 0.114],
                  [s * 0.048, 0.41, 0.133],
                  [s * 0.05, 0.368, 0.142],
                  [s * 0.049, 0.306 + s * 0.017, 0.135],
                ],
                0.0031,
              );
              oval(
                0x343637,
                s * 0.049,
                0.303 + s * 0.017,
                0.135,
                0.004,
                0.011,
                0.004,
              );
              cord(
                trim,
                [
                  [s * 0.092, 0.193, 0.105],
                  [s * 0.112, 0.149, 0.095],
                  [s * 0.142, 0.082, 0.076],
                ],
                0.004,
              );
            }
          } else {
            loft(
              trim,
              [
                [0.49, 0.089, 0.083, -0.087],
                [0.512, 0.087, 0.085, -0.084],
                [0.539, 0.071, 0.067, -0.067],
              ],
              18,
            );
            loft(
              0xe2d9c6,
              [
                [0.535, 0.068, 0.066, -0.066],
                [0.546, 0.067, 0.062, -0.062],
              ],
              18,
            );
          }
        }
      }),
    );
  const outfit = new T.Mesh(cache.get(key), finish);
  outfit.position.y = base;
  body.add(outfit);
  // Sleeves use their own local axis so the cuff follows elbow rotation.
  return (from, to, lower) => {
    const id = key + (lower ? "forearm" : "upper");
    if (!cache.has(id))
      cache.set(
        id,
        sculpture((loft) => {
          const r = down ? 0.075 : tailored ? 0.062 : 0.066;
          const profile = lower
            ? [
                [-0.16, 0.41],
                [-0.09, 0.75],
                [0, 0.93],
                [0.09, 0.96],
                [0.17, 0.91],
                [0.22, 0.94],
                [0.33, 0.88],
                [0.61, 0.82],
                [0.74, 0.75],
                [0.81, 0.82],
                [0.87, 0.78],
                [0.91, 0.66],
              ]
            : [
                [-0.31, 0.16],
                [-0.24, 0.62],
                [-0.1, 0.92],
                [0.05, 1],
                [0.42, 0.93],
                [0.71, 0.95],
                [0.8, 0.9],
                [0.88, 0.96],
                [1, 0.96],
                [1.18, 0.78],
                [1.29, 0.32],
              ];
          loft(
            color,
            profile.map(([y, f]) => [y, r * f, r * f, -r * f]),
            14,
            1,
          );
          if (lower) {
            loft(
              tailored ? color : trim,
              [
                [0.9, r * 0.71, r * 0.71, -r * 0.71],
                [0.99, r * 0.68, r * 0.68, -r * 0.68],
              ],
              14,
              1,
            );
            if (tailored)
              loft(
                0xe0e1da,
                [
                  [0.99, 0.04, 0.04, -0.04],
                  [1.035, 0.038, 0.038, -0.038],
                ],
                14,
                1,
              );
          }
        }),
      );
    const sleeve = new T.Mesh(cache.get(id), finish);
    sleeve.position.set(...from);
    const axis = new T.Vector3(...to).sub(sleeve.position);
    sleeve.scale.y = axis.length();
    sleeve.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      axis.normalize(),
    );
    body.add(sleeve);
  };
}
