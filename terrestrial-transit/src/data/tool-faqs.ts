export interface ToolFaqItem {
  question: string;
  answerHtml: string;
}

export const TOOL_FAQS: Record<string, ToolFaqItem[]> = {
  // ─── 1. STL → OBJ ─────────────────────────────────────────────────
  'stl-to-obj': [
    {
      question: 'Why do sharp 90-degree edges look pillowy or shaded strangely in Blender after converting STL to OBJ?',
      answerHtml:
        'Binary and ASCII STL store flat triangle soup with no shared corners, so every facet has its own normal. When this converter merges duplicate vertices within <code>1e-5</code> and runs <code>computeVertexNormals()</code>, faces meeting at a sharp corner share an averaged vertex normal, which creates soft shading gradients across flat mechanical walls. In Blender, enable <strong>Shade Auto Smooth</strong> (or add a <strong>Smooth by Angle</strong> modifier set around 35°) so curved fillets stay smooth while crisp corners keep flat shading.',
    },
    {
      question: 'Why do Bevel, Boolean, or Subdivision Surface modifiers still pinch on an OBJ converted from STL?',
      answerHtml:
        'Welding coincident vertices turns STL triangle soup into an indexed mesh, yet the underlying topology remains all triangles—often with long thin slivers or dense edge poles left over from CAD tessellation. Before running Subdivision or Bevel in Blender, enter Edit Mode and run <strong>Tris to Quads</strong> (<code>Alt+J</code>), <strong>Limited Dissolve</strong> on planar CAD faces, and check <strong>Select All by Trait → Non Manifold</strong> to catch open seams inherited from the source STL.',
    },
    {
      question: 'Did reducing the vertex count to roughly one-third lose geometric detail?',
      answerHtml:
        'No geometric accuracy is lost. Because STL cannot index vertices, a closed mesh corner shared by six triangles gets written six separate times in the STL file. Wavefront OBJ references shared coordinates by index inside <code>f</code> face records, so deduplicating identical coordinates shrinks vertex entries by roughly two-thirds while keeping every triangle corner in its exact position.',
    },
    {
      question: 'How do I stop a 100 mm mechanical STL from importing 100 meters tall in Blender or Maya?',
      answerHtml:
        'STL files contain unitless numbers—usually exported in millimeters—while Blender assumes <code>1 OBJ unit = 1 meter</code> and Maya defaults to centimeters. You can either set <strong>Scale Multiplier</strong> to <code>0.001</code> under <strong>Adjust Dimensions</strong> before converting to OBJ, or enter <code>0.001</code> in Blender’s Wavefront OBJ import scale box.',
    },
    {
      question: 'Can I immediately bake textures or UV-paint an OBJ that started as an STL?',
      answerHtml:
        'STL carries zero UV coordinates (<code>vt</code>) or material definitions, so the exported OBJ contains positions and normals only. For clean UV islands without stretching across CAD-generated triangle fans, run <strong>Smart UV Project</strong> (with a small island margin) or <strong>Cube Projection</strong> in Blender before sending the model to Substance Painter.',
    },
  ],

  // ─── 2. STL → STEP ────────────────────────────────────────────────
  'stl-to-step': [
    {
      question: 'Why can’t I fillet edges or edit hole diameters in SolidWorks or Fusion 360 after STL-to-STEP conversion?',
      answerHtml:
        'Converting a triangle mesh to STEP builds a <strong>faceted B-Rep</strong> in which every STL triangle becomes a flat planar <code>Geom_Plane</code> face—it cannot reverse-engineer parametric extrudes, revolved cylinders, or fillets. Treat the STEP as an accurate dimensional reference: project a <strong>Mesh Section Sketch</strong> in Fusion 360 to trace true circles over holes, or run Fusion 360’s <strong>Convert Mesh → Prismatic</strong> feature on mechanical parts.',
    },
    {
      question: 'Why does the converter simplify meshes over 20,000 triangles, and what breaks if I uncheck it?',
      answerHtml:
        'Each triangle converted to ISO 10303 STEP generates roughly <strong>2.6 KB</strong> of topological entities (planar face, edge curves, vertices, and B-Rep loops). A 20,000-triangle mesh yields a manageable ~52 MB STEP file; an unsimplified 300,000-triangle 3D scan balloons toward ~780 MB, which can exhaust browser WebAssembly memory and freeze SolidWorks or Fusion 360 on open. Keep simplification enabled for high-poly scans, or isolate and decimate non-critical areas beforehand.',
    },
    {
      question: 'Why did my converted STEP import as dozens of open surface bodies instead of a single solid body?',
      answerHtml:
        'If the input STL contains open boundary holes, flipped triangle normals, or self-intersections, OpenCASCADE cannot close the geometry into a watertight <code>CLOSED_SHELL</code> solid and instead serializes <code>OPEN_SHELL</code> surface bodies in STEP. Repair non-manifold edges first in Blender’s 3D-Print Toolbox, MeshLab, or Windows 3D Builder, then re-export the STL before wrapping it to STEP.',
    },
    {
      question: 'My STL was exported in inches—why did the STEP file open 25.4× too small in CAD?',
      answerHtml:
        'STL stores raw numbers without unit tags, whereas STEP expects real-world engineering units. Before clicking Convert, switch the <strong>Default Unit</strong> dropdown from <code>Millimeters (mm)</code> to <code>Inches (in)</code>—the engine scales coordinates by <code>25.4×</code> so a 4-inch bracket imports into SolidWorks or Creo at exactly <code>101.6 mm</code>.',
    },
    {
      question: 'Can a machinist actually generate CNC toolpaths from a faceted STL-to-STEP file?',
      answerHtml:
        'Yes for 3-axis surfacing and roughing passes (for example in Fusion 360 CAM or Mastercam), where ball-end mills follow the faceted faces reliably. However, 2.5D operations like helical bore milling, tapping, and circular <code>G02/G03</code> arcs need true analytical arcs—sketch clean circles on top of the imported STEP faces before programming precision bores.',
    },
  ],

  // ─── 3. STL → 3MF ─────────────────────────────────────────────────
  'stl-to-3mf': [
    {
      question: 'How does converting a 40 MB STL into a 3MF shrink it below 5 MB without losing mesh precision?',
      answerHtml:
        'Binary STL repeats three 32-bit coordinates for every single triangle regardless of shared corners, whereas 3MF stores a single indexed <code>&lt;vertices&gt;</code> list referenced by <code>&lt;triangle&gt;</code> indices and wraps the XML inside a DEFLATE-compressed ZIP container. Combining vertex welding with ZIP compression typically cuts file size by 75% to 90% with zero geometric decimation.',
    },
    {
      question: 'My STLs always open microscopic or 25.4× oversized in Bambu Studio and Cura—does 3MF stop that?',
      answerHtml:
        'Yes, provided you pick the matching input scale before converting. STL has no unit header so slicers guess millimeters; this converter multiplies by your chosen <strong>Default Unit</strong> (<code>mm</code>, <code>cm</code>, <code>m</code>, or <code>inch</code>) and embeds <code>unit="millimeter"</code> directly inside <code>3D/3dmodel.model</code>, eliminating slicer scale prompts forever.',
    },
    {
      question: 'Why doesn’t the exported 3MF carry filament presets or printer profiles like files from MakerWorld?',
      answerHtml:
        'Community portals often distribute full slicer project archives containing machine G-code settings, build-plate layouts, and AMS filament maps. This tool writes a clean, vendor-neutral 3MF geometry package (<code>[Content_Types].xml</code>, <code>_rels/.rels</code>, and <code>3D/3dmodel.model</code>), which avoids overwriting your own nozzle, bed, and filament settings when opened in PrusaSlicer, Cura, or Bambu Studio.',
    },
    {
      question: 'How can I inspect or debug the raw coordinates inside a converted .3mf file?',
      answerHtml:
        'Every 3MF file follows the Open Packaging Convention ZIP specification. Rename a copy from <code>.3mf</code> to <code>.zip</code> (or extract it with <code>unzip</code> / 7-Zip) and open <code>3D/3dmodel.model</code> in any text editor to inspect the exact <code>unit="millimeter"</code> attribute, vertex positions, and triangle indices.',
    },
  ],

  // ─── 4. STL → GLB ─────────────────────────────────────────────────
  'stl-to-glb': [
    {
      question: 'Why did my 3D-print STL turn sideways and look as huge as a building in AR Quick Look or Three.js?',
      answerHtml:
        'Two coordinate standards clash here: 3D-printing STLs are typically <strong>Z-up in millimeters</strong>, while the glTF 2.0 / GLB spec mandates <strong>Y-up in meters</strong> (<code>1 unit = 1 meter</code>). A <code>150 mm</code> print becomes <code>150 meters</code> tall in AR unless you set <strong>Scale Multiplier</strong> to <code>0.001</code> under <strong>Adjust Dimensions</strong> before exporting, and rotate <code>-90°</code> on X in Blender or Three.js if the model lies on its back.',
    },
    {
      question: 'Can I turn the exported GLB into a .usdz file for iPhone Safari AR Quick Look?',
      answerHtml:
        'Yes—make sure you scale millimeters to meters (<code>0.001×</code>) first so the AR object appears at true physical desk size. You can feed the resulting GLB directly into Google’s <code>&lt;model-viewer ar&gt;</code> web component (which generates iOS USDZ automatically) or open it in Apple’s <strong>Reality Converter</strong> app on macOS to save a standalone <code>.usdz</code>.',
    },
    {
      question: 'Why does the GLB render in plain matte gray instead of retaining slicer or CAD colors?',
      answerHtml:
        'Standard STL files carry only triangle vertices and face normals—no color channels, UV coordinates, or texture maps. To guarantee immediate visibility in WebGL and Shopify viewers, the exporter assigns a neutral gray PBR <code>MeshStandardMaterial</code>. You can recolor it dynamically via <code>material.color.set(...)</code> in Three.js or swap PBR materials inside Blender.',
    },
    {
      question: 'My scanned STL turned into an 8 MB GLB—how do I shrink it for fast mobile page loads?',
      answerHtml:
        'The browser pipeline outputs uncompressed glTF binary for maximum compatibility across web, desktop, and slicer tools that lack Draco decoders. For high-poly e-commerce or mobile AR assets, compress the exported GLB afterward with <code>npx @gltf-transform/cli optimize in.glb out.glb --compress draco</code> or Blender’s glTF Draco export option.',
    },
  ],

  // ─── 5. OBJ → STL ─────────────────────────────────────────────────
  'obj-to-stl': [
    {
      question: 'My OBJ looked smooth and round in Blender—why do flat triangle facets show up after converting to STL?',
      answerHtml:
        'Wavefront OBJ stores per-vertex normals (<code>vn</code>) that blend lighting across coarse polygons to fake smoothness on screen. STL discards vertex normals and stores one flat normal per triangle, revealing the true underlying polygon resolution. Before exporting your OBJ for 3D printing, apply a <strong>Subdivision Surface</strong> modifier (level 2–3) or increase cylinder segment counts so the physical mesh is genuinely curved.',
    },
    {
      question: 'Why does PrusaSlicer or Cura warn about "open edges" or thin shells vanishing on an OBJ-to-STL print?',
      answerHtml:
        'Artists frequently leave single-sided planes (zero-thickness capes, hair cards, open bottoms) or inward-facing normals in OBJ models because screen renderers hide them with double-sided shading. Slicers require closed volumes with wall thickness. In Blender, add a <strong>Solidify</strong> modifier (at least <code>0.8–1.2 mm</code> for a 0.4 mm nozzle) and run <strong>Recalculate Outside</strong> (<code>Shift+N</code>) before converting.',
    },
    {
      question: 'Can concave N-gons (like L-shaped walls or Boolean cutouts) triangulate badly from OBJ to STL?',
      answerHtml:
        'Yes. Three.js <code>OBJLoader</code> triangulates faces with more than three vertices using a vertex fan anchored at the first point, which works cleanly on convex quads but can stretch bridging triangles across empty pockets on concave N-gons. If your OBJ has complex 5+ sided cutouts from SketchUp or Blender, apply a <strong>Triangulate</strong> modifier (using <em>Beauty</em> or <em>Clip</em> mode) before uploading.',
    },
    {
      question: 'My OBJ had separate helmet, visor, and base groups—how do I print them as separate parts from one STL?',
      answerHtml:
        'STL is a single flat triangle list with no object hierarchy, so all OBJ groups merge into one file. Once imported into Bambu Studio, PrusaSlicer, or OrcaSlicer, right-click the model and select <strong>Split → To Objects</strong> (for separate bed placement) or <strong>Split → To Parts</strong> (to keep original alignment for multi-color or per-part infill overrides).',
    },
    {
      question: 'Why did an OBJ exported from Blender print 1000× too small (under 1 mm) in my slicer?',
      answerHtml:
        'Blender exports OBJ coordinates in meters by default—a 180 mm figurine writes out at height <code>0.18</code>, which slicers read as <code>0.18 mm</code>. Look at the live <strong>SIZE</strong> readout after dropping your <code>.obj</code>, expand <strong>Adjust Dimensions</strong>, and enter <code>1000</code> in <strong>Scale Multiplier</strong> before exporting the STL.',
    },
  ],

  // ─── 6. OBJ → STEP ────────────────────────────────────────────────
  'obj-to-step': [
    {
      question: 'My Blender or Maya OBJ is built with clean quads—will those stay rectangular faces in the STEP file?',
      answerHtml:
        'No. When <code>OBJLoader</code> parses the OBJ, every quad is triangulated before passing to OpenCASCADE, producing a faceted B-Rep where each triangle is a flat planar face. If you specifically need smooth quad-derived NURBS surfaces for industrial Class-A surfacing, use Rhino’s <strong>QuadRemesh → SubD → ToNURBS</strong> or Fusion 360’s <strong>Form → Convert Quad Mesh to T-Spline</strong> prior to STEP export.',
    },
    {
      question: 'Why do high-poly sculpted OBJs above 20,000 triangles trigger automatic simplification before STEP export?',
      answerHtml:
        'STEP describes every face with verbose ISO 10303 ASCII topology (~2.66 KB per triangle), unlike compact 50-byte binary STL facets. Converting a 250k-triangle ZBrush sculpt unsimplified would create a ~650 MB text file that hits WebAssembly memory limits and stalls desktop CAD import. Keeping <strong>Simplify to 20k triangles</strong> checked produces a crisp ~52 MB reference body.',
    },
    {
      question: 'My OBJ has loose floating vertices or overlapping kitbash shells—will STEP conversion crash?',
      answerHtml:
        'The CAD worker welds coincident vertices within <code>1e-5</code>, strips degenerate zero-area triangles, and cascades through three B-Rep builders (<code>StlAPI_Reader</code>, <code>RWStl</code>, and manual <code>BRepBuilderAPI_Sewing</code>). Still, stray disconnected edges or self-intersecting kitbash sub-meshes can prevent a closed solid—merge or remesh overlapping parts and remove loose geometry if your CAD tool imports an open surface.',
    },
    {
      question: 'How do I fix Maya centimeter or Blender meter OBJs so the STEP opens at exact millimeter scale in SolidWorks?',
      answerHtml:
        'Unlike STL, OBJ files do not display the <strong>Default Unit</strong> dropdown—use <strong>Adjust Model Dimensions & Scale</strong> right on the file card instead. Choose the <code>10×</code> preset for centimeter Maya/ZBrush exports, type <code>1000</code> into <strong>Scale Multiplier</strong> for meter Blender exports, or type your exact target width in millimeters.',
    },
    {
      question: 'Can I run Finite Element Analysis (FEA) or mold draft checks on an OBJ-to-STEP model?',
      answerHtml:
        'Draft-angle visualization, interference detection, and bounding clearances work reliably right away. Volumetric FEA/CFD meshing requires the imported STEP to form a closed watertight solid—and note that tiny sharp triangle facets can trigger localized tetrahedral mesh density spikes unless smoothed or remeshed inside your simulation preprocessor.',
    },
  ],

  // ─── 7. OBJ → 3MF ─────────────────────────────────────────────────
  'obj-to-3mf': [
    {
      question: 'I selected an .obj that has a matching .mtl and PNG textures on my drive—why aren’t colors inside the 3MF?',
      answerHtml:
        'For privacy and browser sandbox security, selecting a single <code>.obj</code> cannot read external <code>.mtl</code> libraries or PNG/JPG images sitting beside it on disk. In addition, full-color 3D printing on Bambu AMS or Prusa MMU works with discrete filament zones rather than UV image textures. Load the clean, welded 3MF into your slicer and apply <strong>Color Painting</strong> or filament assignments directly.',
    },
    {
      question: 'How are multiple OBJ groups (o / g) and scene transforms written into the 3MF archive?',
      answerHtml:
        'During 3MF serialization, every mesh in the OBJ scene is transformed into world space, deduplicated within a <code>1e-5</code> coordinate tolerance, and packed as a single contiguous <code>&lt;object id="1"&gt;</code> mesh inside <code>3D/3dmodel.model</code>. If your OBJ held separate detachable props, use <strong>Split → To Objects</strong> inside PrusaSlicer or Bambu Studio after importing the 3MF.',
    },
    {
      question: 'Why does a 15 cm figurine from ZBrush or Maya shrink to 15 mm inside the 3MF unless I resize it?',
      answerHtml:
        'Our 3MF exporter writes <code>unit="millimeter"</code> into the XML model tag using the raw numbers from your OBJ. ZBrush and Maya commonly export 1 unit = 1 cm (so 15 cm reads as <code>15</code> units → <code>15 mm</code>). Check the <strong>SIZE</strong> badge on the file card and click the <code>10×</code> preset in <strong>Adjust Dimensions</strong> before converting.',
    },
    {
      question: 'Does vertex welding repair an OBJ that fails slicer manifold checks?',
      answerHtml:
        'Vertex welding within <code>1e-5</code> automatically stitches split UV/shading seams where adjacent triangles shared coordinates without sharing indices—fixing many false boundary warnings. However, it cannot invent missing back walls on single-sided geometry or flip inverted polygons; add thickness or fill open holes in your 3D editor if the slicer still warns about open edges.',
    },
  ],

  // ─── 8. OBJ → GLB ─────────────────────────────────────────────────
  'obj-to-glb': [
    {
      question: 'Why did my OBJ’s .mtl materials and image textures disappear in the converted .glb?',
      answerHtml:
        'Wavefront OBJ splits assets across separate <code>.obj</code>, <code>.mtl</code>, and image files on your disk, which a single-file browser drop cannot access. Furthermore, our client-side welding pipeline rebuilds clean position/normal geometry buffers with a default neutral PBR material so the <code>.glb</code> opens reliably across WebGL viewers. To bake external PNG maps directly into a GLB, import the <code>.obj</code> + <code>.mtl</code> together in Blender and export glTF 2.0 from there.',
    },
    {
      question: 'Why did crisp mechanical edges on my OBJ start looking dark or rounded in Three.js after converting to GLB?',
      answerHtml:
        'Deduplicating coincident vertices along 90-degree corners forces adjacent flat faces to share averaged smooth vertex normals, producing shading gradients across sharp seams. Restore crisp industrial shading by applying <strong>Edge Split</strong> / <strong>Smooth by Angle</strong> (~35°) in Blender or setting <code>material.flatShading = true</code> on faceted meshes in Three.js.',
    },
    {
      question: 'How should I scale an OBJ modeled in millimeters or centimeters before dropping the GLB into AR Quick Look?',
      answerHtml:
        'The glTF 2.0 specification defines <code>1 unit = 1 meter</code>, so a 200-unit millimeter OBJ appears 200 meters tall in iOS AR Quick Look or WebXR. Open <strong>Adjust Dimensions</strong> and set <strong>Scale Multiplier</strong> to <code>0.001</code> (for mm sources) or <code>0.01</code> (for cm sources) before exporting your GLB.',
    },
    {
      question: 'Will my OBJ’s named parts (o / g groups) stay separately selectable inside Three.js after converting to GLB?',
      answerHtml:
        'Separate <code>o</code> or <code>g</code> declarations in an OBJ become individual named mesh nodes in the exported glTF scene, so you can toggle or style them with <code>scene.getObjectByName(...)</code> in Three.js. However, because our vertex-welding pass normalizes each object into a single geometry buffer without material-group splits, a single object using multiple <code>usemtl</code> tags can lose sub-material primitives during export—export multi-material parts as separate named objects first.',
    },
  ],

  // ─── 9. STEP → STL ────────────────────────────────────────────────
  'step-to-stl': [
    {
      question: 'Small 3 mm holes or curved fillets look slightly faceted in the STL—can I get finer tessellation here?',
      answerHtml:
        'OpenCASCADE tessellates surfaces using <code>0.1</code> linear chord deflection and <code>0.5 rad</code> (~28.6°) angular deflection. Because our CAD worker applies uniform <strong>Scale Multiplier</strong> to the B-Rep solid <em>before</em> tessellating, scaling a tiny millimeter STEP part up by <code>10×</code> in <strong>Adjust Dimensions</strong> cuts linear chord error tenfold relative to the part! Then scale back to <code>10%</code> inside your slicer.',
    },
    {
      question: 'My STEP assembly contains 15 separate brackets and bolts—how do I avoid printing them fused as one STL?',
      answerHtml:
        'Multi-body STEP assemblies tessellate into a single binary STL file because the STL spec has no multi-object hierarchy. Once you drop the STL into PrusaSlicer, OrcaSlicer, or Bambu Studio, right-click the model and click <strong>Split → To Objects</strong> to separate every non-touching bolt and plate onto the build plate, or <strong>Split → To Parts</strong> to adjust per-component infill.',
    },
    {
      question: 'Why isn’t the 3D eye preview icon available for STEP files before converting to STL?',
      answerHtml:
        'The interactive WebGL previewer renders polygon meshes (STL, OBJ, 3MF, GLB) directly on the GPU, whereas STEP requires OpenCASCADE B-Rep tessellation first. You still get automatic millimeter bounding-box dimensions and CAD face counts immediately after dropping the <code>.step</code>, and you can preview the converted <code>.stl</code> right afterward.',
    },
    {
      question: 'My STEP part was modeled in inches—how do I catch and fix a 25.4× scale error before slicing?',
      answerHtml:
        'While most STEP files declare units in their header, legacy exports occasionally write unitless or misflagged inch coordinates. Always check the <strong>SIZE (X × Y × Z mm)</strong> pill in the file list—if a 4-inch flange reads <code>4.0 × 4.0 × 0.5 mm</code>, click <strong>Adjust Dimensions → Inches → mm (25.4×)</strong> before converting.',
    },
    {
      question: 'Why did the first STEP conversion pause briefly, and why do huge 100+ MB STEP assemblies struggle in browsers?',
      answerHtml:
        'The first CAD job downloads and initializes the ~20 MB OpenCASCADE WebAssembly kernel locally (which stays cached for the rest of your session). Massive assemblies with hundreds of fasteners or threaded bodies can exceed a single browser tab’s WebAssembly memory limit during B-Rep expansion—suppress minor hardware or split huge assemblies into sub-assemblies in your CAD viewer first.',
    },
  ],

  // ─── 10. STEP → OBJ ───────────────────────────────────────────────
  'step-to-obj': [
    {
      question: 'Why do cylinders and fillets from a STEP file show long shading streaks inside Blender or KeyShot?',
      answerHtml:
        'CAD tessellation generates narrow triangle fans along trimmed NURBS boundaries, and vertex welding shares normals across 90-degree edges—causing smooth shading interpolation artifacts across flat transitions. In Blender, add a <strong>Weighted Normal</strong> modifier (with <em>Keep Sharp</em> checked) combined with <strong>Smooth by Angle</strong> (~35°) to keep flat CAD faces crisp and cylindrical fillets glassy smooth.',
    },
    {
      question: 'How do I separate bolts, panels, and housings for different materials when the STEP exported as one OBJ?',
      answerHtml:
        'OpenCASCADE extracts all faces into a single welded Wavefront OBJ without STEP AP214 colors or assembly node names. Inside Blender, switch to <strong>Edit Mode</strong>, select all (<code>A</code>), and press <code>P → By Loose Parts</code> to instantly break disconnected solid components into individual selectable objects for material assignment and animation.',
    },
    {
      question: 'Why did my 300 mm mechanical STEP model import 300 meters wide and clip out of Blender’s viewport?',
      answerHtml:
        'CAD STEP geometry typically uses millimeters, whereas Blender treats <code>1 OBJ unit = 1 meter</code>. Either enter <code>0.001</code> in <strong>Scale Multiplier</strong> under <strong>Adjust Dimensions</strong> before converting (note: uniform scaling also keeps B-Rep scale clean), or set <strong>Scale: 0.001</strong> in Blender’s OBJ import dialog.',
    },
    {
      question: 'Can I put a Subdivision Surface modifier on a STEP-to-OBJ mesh to smooth low-poly curves?',
      answerHtml:
        'Avoid Catmull-Clark Subdivision directly on CAD-tessellated OBJ meshes: trimmed holes and fillets contain asymmetric triangles and N-poles that pinch into wavy artifacts when subdivided. Instead, keep the mesh un-subdivided with Weighted Normals, or run <strong>Quad Remesh</strong> if you need clean quad flow for deformation.',
    },
    {
      question: 'How do I apply brushed metal or wood textures to a STEP-to-OBJ part that has no UVs?',
      answerHtml:
        'CAD B-Rep surfaces do not export game-style 0–1 texture UV atlases into OBJ. In Blender, select the object, enter Edit Mode, press <code>U → Smart UV Project</code> (setting Island Margin to <code>0.02</code>), or use procedural <strong>Box / Triplanar</strong> image projection in your shader nodes so textures wrap cleanly without seams.',
    },
  ],

  // ─── 11. STEP → 3MF ───────────────────────────────────────────────
  'step-to-3mf': [
    {
      question: 'Why skip STL and export STEP directly to 3MF for Bambu Studio, PrusaSlicer, or Cura?',
      answerHtml:
        'Exporting STEP to 3MF skips the error-prone STL middleman while running vertex welding across adjacent CAD B-Rep face boundaries (<code>1e-5</code>), embedding explicit <code>unit="millimeter"</code> metadata in XML, and compressing the mesh via ZIP—preventing inch/mm mix-ups and keeping large CAD prints far smaller on disk.',
    },
    {
      question: 'If my STEP file holds a multi-color assembly, can I assign separate filaments in Bambu Studio after converting?',
      answerHtml:
        'The converter writes all B-Rep bodies into a unified geometry object inside <code>3D/3dmodel.model</code> without STEP AP214 color attributes. As long as your sub-parts are non-intersecting shells (or distinct bodies), right-click the imported 3MF in Bambu Studio or PrusaSlicer and select <strong>Split → To Parts</strong> to assign each body to a different AMS/MMU filament.',
    },
    {
      question: 'How do I prevent tiny embossed text or 1 mm fillets in a STEP file from printing blocky in 3MF?',
      answerHtml:
        'OpenCASCADE evaluates curved surfaces at <code>0.1</code> linear deflection and <code>0.5 rad</code> angular deflection. For miniature mechanical parts under 15 mm, apply a uniform <code>10×</code> <strong>Scale Multiplier</strong> right here before converting—OpenCASCADE tessellates the enlarged B-Rep shape at 10× finer relative linear accuracy—then scale down to <code>10%</code> in your slicer.',
    },
    {
      question: 'Why did my slicer report non-manifold edges on a STEP file that opened cleanly in CAD?',
      answerHtml:
        'Some STEP files—especially converted <a href="/iges-to-step" class="text-link hover:underline">IGES exports</a> or surface-modeled shells—contain open zero-thickness surface patches rather than closed watertight solids. Tessellating an open sheet leaves single-sided boundary edges in the 3MF. Use your CAD program’s <strong>Stitch</strong>, <strong>Knit</strong>, or <strong>Thicken</strong> command to close open surfaces into solid bodies before converting.',
    },
  ],

  // ─── 12. STEP → GLB ───────────────────────────────────────────────
  'step-to-glb': [
    {
      question: 'How do I avoid Three.js camera clipping or broken orbit zoom when loading a converted STEP in WebGL?',
      answerHtml:
        'Engineering STEP files normally measure in millimeters, so a <code>1,200 mm</code> machine frame exceeds Three.js’s default <code>PerspectiveCamera</code> far clipping plane (<code>1000</code>), slicing half the model out of view. Before converting, open <strong>Adjust Dimensions</strong> and enter <code>0.001</code> in <strong>Scale Multiplier</strong> so the exported GLB sits in standard glTF meters (<code>1.2 m</code>) with smooth orbit damping.',
    },
    {
      question: 'My product configurator needs separate clickable buttons and rotating doors—why did STEP-to-GLB export one mesh?',
      answerHtml:
        'OpenCASCADE traverses every CAD face across the STEP compound and welds them into a single <code>THREE.Mesh</code> with a neutral gray <code>MeshStandardMaterial</code>, discarding STEP assembly hierarchy names and AP214 face colors. For interactive multi-part web configurators, convert each moving or independently styled component as its own STEP → GLB and parent them inside Three.js or Blender.',
    },
    {
      question: 'How do I reduce a heavy multi-megabyte STEP-to-GLB file for fast storefront and mobile web loading?',
      answerHtml:
        'Complex STEP assemblies with helical screw threads, knurling, and tiny chamfers generate high triangle counts, and the converter outputs uncompressed GLB for universal compatibility. Suppress invisible internal hardware and threads in CAD first, then run the exported GLB through <code>npx @gltf-transform/cli optimize input.glb output.glb --compress draco</code> to cut transfer size by 60–90%.',
    },
    {
      question: 'Why do machined flat faces next to rounded chamfers show subtle dark shading gradients in WebGL?',
      answerHtml:
        'Welding shared vertices across adjacent CAD faces blends normals across 90-degree edges as well as curved fillets. For crisp studio-render highlights in Three.js or <code>&lt;model-viewer&gt;</code>, open the GLB in Blender, apply <strong>Smooth by Angle</strong> (~35°) or <strong>Edge Split</strong>, and re-export.',
    },
  ],

  // ─── 13. 3MF → STL ────────────────────────────────────────────────
  '3mf-to-stl': [
    {
      question: 'Why did parts from a Bambu Studio or MakerWorld .3mf stack on top of each other, or modifier cubes turn solid?',
      answerHtml:
        'Slicer project <code>.3mf</code> files store build-plate placement matrices inside <code>&lt;build&gt;&lt;item transform="..."&gt;</code> and keep support blockers, negative parts, and modifiers as extra <code>&lt;object&gt;</code> meshes inside <code>3D/Objects/*.model</code>. Our parser extracts every mesh directly without applying build-item transforms or hiding slicer helper volumes. Delete modifiers and export a geometry-only 3MF/STL from the slicer if you see extra blocks, or use <strong>Split → To Objects</strong> in your slicer afterward.',
    },
    {
      question: 'Why do older CNC CAM tools and quoting portals reject 3MF even though it holds triangles just like STL?',
      answerHtml:
        'Unlike binary STL (an 80-byte header plus flat 50-byte triangle records), 3MF is a compressed ZIP archive containing Open Packaging relationships and XML namespaces. Legacy CAM kernels, older firmware utilities, and automated fabrication quote engines often read only raw binary STL streams—making extraction to STL necessary for compatibility.',
    },
    {
      question: 'Why did my 2 MB .3mf turn into a 14 MB .stl after conversion?',
      answerHtml:
        '3MF indexes shared vertices and compresses XML inside a ZIP container, whereas binary STL writes uncompressed coordinates and repeats all three vertex positions for every triangle. The larger STL contains the exact same triangle geometry—just stored flat without indexing or DEFLATE compression.',
    },
    {
      question: 'Will multi-color paint strokes, infill settings, or tree supports from my 3MF transfer into the STL?',
      answerHtml:
        'No. STL supports only raw triangle positions and flat face normals—print profiles, thumbnails, and brush-painted filament data are discarded. If your 3MF consisted of multiple distinct solid objects for multi-material printing, right-click the STL in Bambu Studio or PrusaSlicer and run <strong>Split → To Parts</strong> to reassign filaments per shell.',
    },
  ],

  // ─── 14. 3MF → OBJ ────────────────────────────────────────────────
  '3mf-to-obj': [
    {
      question: 'Why does Blender fail to open Bambu Studio .3mf files natively, and how does converting to OBJ solve it?',
      answerHtml:
        'Blender does not include a built-in 3MF importer, and community add-ons frequently fail on Bambu Studio or PrusaSlicer multi-file assemblies that place geometry inside <code>3D/Objects/*.model</code>. Our custom parser scans every <code>.model</code> entry in the 3MF ZIP, welds vertices within <code>1e-5</code>, computes smooth normals, and writes a universal Wavefront <code>.obj</code> that opens cleanly in Blender, Maya, ZBrush, and Cinema 4D.',
    },
    {
      question: 'My parts were arranged neatly on the 3MF build plate—why did they export centered at their local origins in OBJ?',
      answerHtml:
        'Slicers save bed arrangements inside <code>&lt;build&gt;&lt;item transform="..."&gt;</code> tags while leaving raw coordinates untouched inside <code>3D/Objects/*.model</code>. Because this converter reads the <code>&lt;mesh&gt;</code> vertices directly, arranged assemblies export un-positioned. In Blender Edit Mode, press <code>A</code> then <code>P → By Loose Parts</code> to separate and reposition individual objects.',
    },
    {
      question: 'How should I prep a triangulated 3MF-to-OBJ mesh for sculpting or clean UV texturing?',
      answerHtml:
        '3MF strictly mandates triangular faces and carries no UV coordinates (<code>vt</code>). In Blender or ZBrush, convert flat CAD triangles toward quads with <strong>Tris to Quads</strong> (<code>Alt+J</code>) or run <strong>Voxel Remesh</strong> / <strong>ZRemesher</strong> for organic sculpting, then generate clean texture islands using <strong>Smart UV Project</strong>.',
    },
    {
      question: 'Why did my 1.5 MB .3mf balloon into a 12 MB .obj, and why is Blender slow to open dense OBJ exports?',
      answerHtml:
        'A <code>.3mf</code> file compresses XML inside a ZIP archive, whereas Wavefront OBJ is uncompressed plain-text decimal coordinates plus reconstructed <code>vn</code> normals. When importing high-poly OBJ files into Blender 3.2+, choose the newer C++-backed <strong>Wavefront (.obj)</strong> importer rather than the legacy Python importer—it parses million-triangle OBJ files over 10× faster.',
    },
  ],

  // ─── 15. 3MF → STEP ───────────────────────────────────────────────
  '3mf-to-step': [
    {
      question: 'Can I turn holes and curves from a converted 3MF-to-STEP back into editable cylinders in SolidWorks or Fusion 360?',
      answerHtml:
        'The direct conversion outputs a <strong>faceted B-Rep</strong> where each triangle becomes a flat planar face—so you cannot click a curved hole to edit its radius directly. For parametric edits, use the STEP body as a snap reference for <strong>Intersection Curve</strong> (SolidWorks) or <strong>Mesh Section Sketch</strong> (Fusion 360), or run Fusion 360’s <strong>Convert Mesh → Prismatic</strong> tool.',
    },
    {
      question: 'Why won’t SolidWorks compute volume or mass properties on a STEP file converted from a multi-part 3MF?',
      answerHtml:
        'Mass calculations require a closed, non-intersecting watertight solid (<code>CLOSED_SHELL</code>). If the source 3MF contained un-unioned overlapping objects, zero-thickness modifiers, or tiny non-manifold gaps in any <code>.model</code> mesh, OpenCASCADE writes open surface shells instead. Repair watertightness in your slicer or mesh editor first, or run SolidWorks <strong>Knit Surface</strong> (with <em>Create solid</em> checked) after importing.',
    },
    {
      question: 'When should I keep vs. disable the 20,000-triangle simplification when wrapping 3MF to STEP?',
      answerHtml:
        'Every triangle writes ~2.66 KB of ASCII STEP B-Rep text and consumes significant WebAssembly heap—around 38k triangles already approaches browser WebAssembly’s ~2 GB memory ceiling. Keeping <strong>Simplify to 20k triangles</strong> enabled caps output near ~52 MB safely; only uncheck it when a part sits slightly above threshold (around 21k–30k triangles) and critical bolt holes would lose roundness.',
    },
    {
      question: 'Does the converter read non-millimeter unit="inch" or unit="meter" headers inside 3MF XML files?',
      answerHtml:
        'The worker extracts raw <code>&lt;vertex&gt;</code> coordinates directly from the <code>.model</code> XML without auto-multiplying by the XML <code>unit</code> attribute. Since most 3MF files use millimeters, dimensions match 1:1—but if your 3MF came from an inch- or centimeter-unit export, inspect the <strong>SIZE</strong> readout after dropping the file and apply <code>25.4×</code> or <code>10×</code> under <strong>Adjust Dimensions</strong>.',
    },
  ],

  // ─── 16. 3MF → GLB ────────────────────────────────────────────────
  '3mf-to-glb': [
    {
      question: 'Why didn’t my Bambu Studio AMS color painting carry over into the GLB?',
      answerHtml:
        'Slicers encode filament painting via proprietary 3MF triangle attributes or hex masks mapped to extruder slots, whereas GLB uses glTF 2.0 PBR materials (<code>MeshStandardMaterial</code>, base-color maps, roughness, and metalness). This converter extracts clean welded geometry with a uniform neutral gray PBR material; apply multi-material colors or textures afterward in Blender or Three.js.',
    },
    {
      question: 'How do I make Shopify 3D and Apple AR Quick Look display a converted 3MF at true physical desk size?',
      answerHtml:
        '3MF defaults to millimeters, whereas Shopify, WebXR, and Apple AR Quick Look expect glTF 2.0 units in <strong>meters</strong>. Open <strong>Adjust Dimensions</strong> and enter <code>0.001</code> into <strong>Scale Multiplier</strong> before exporting the GLB so a 120 mm desktop print renders at exactly <code>0.12 m</code> (4.7 inches) in mobile augmented reality instead of 120 meters tall.',
    },
    {
      question: 'Why is my upright 3MF model lying on its back when loaded into Three.js or <model-viewer>?',
      answerHtml:
        '3D printers slice with <strong>+Z pointing up</strong>, while glTF/GLB defines <strong>+Y as up</strong>. A part oriented flat on a 3MF build plate tilts backward 90° in Y-up web viewers unless you rotate <code>-90°</code> around the X axis in Blender or in your Three.js scene loader.',
    },
    {
      question: 'How do I change the neutral gray GLB finish to look like matte PLA or metallic silk filament on my website?',
      answerHtml:
        'The converter assigns a neutral base PBR material so every viewer displays clean shading out of the box. Inside Three.js or <code>&lt;model-viewer&gt;</code>, swap the material color programmatically and tune <code>roughness</code> to <code>0.75–0.85</code> (<code>metalness: 0</code>) for realistic matte PLA, or <code>roughness: 0.25</code> with subtle <code>metalness: 0.2</code> for glossy silk filament previews.',
    },
  ],

  // ─── 17. GLB → STL ────────────────────────────────────────────────
  'glb-to-stl': [
    {
      question: 'Why did a human-sized GLB character become a 1.8 mm speck lying on its back in Cura or Bambu Studio?',
      answerHtml:
        'The glTF 2.0 standard enforces <strong>Y-up</strong> coordinates in <strong>meters</strong>, while slicers read unitless STL numbers as <strong>Z-up millimeters</strong>—so a <code>1.8 m</code> character becomes <code>1.8 mm</code> tall and rotated 90°. Fix scale right here using <strong>Adjust Dimensions</strong> (enter <code>1000</code> in <strong>Scale Multiplier</strong> or type your exact target height in mm), then rotate upright on the slicer bed.',
    },
    {
      question: 'My GLB is posed mid-action in a web viewer—why did the STL export in its default T-pose?',
      answerHtml:
        'Skinned GLB characters store skeletal bone animations separately from the rest-pose vertex buffer, and static conversion exports the bind-pose geometry (while preserving static node transforms). To 3D-print a specific animation frame, open the GLB in Blender, scrub to your desired frame, apply the <strong>Armature</strong> modifier, and export a frozen mesh.',
    },
    {
      question: 'Why does my GLB look textured with deep brick grooves or scales on screen, yet print completely smooth as STL?',
      answerHtml:
        'Normal maps, bump maps, and metallic-roughness shaders in a GLB are purely optical lighting illusions on flat triangles—slicers ignore textures completely. If you want tactile surface relief in your 3D print, subdivide the mesh and bake your height/bump texture into physical geometry using Blender’s <strong>Displace</strong> modifier before exporting.',
    },
    {
      question: 'Why did a Draco-compressed .glb fail to parse during conversion?',
      answerHtml:
        'The worker’s <code>GLTFLoader</code> parses standard uncompressed binary glTF 2.0 files without bundling external Draco or Meshopt WASM decoders. If your <code>.glb</code> uses <code>KHR_draco_mesh_compression</code> (common on Sketchfab or web-optimized assets), open it in Blender and re-export GLB with <em>Compression</em> unchecked, or run <code>gltf-transform copy --decode</code> first.',
    },
    {
      question: 'Can I 3D-print game-ready GLBs directly without fixing open clothes or zero-thickness armor?',
      answerHtml:
        'Game and web GLBs frequently rely on single-sided planes (alpha leaves, capes, hair cards) and unclosed bottom caps that vanish or fail slicing. Always scrub your slicer’s <strong>Layer Preview</strong> after converting to STL, and thicken paper-thin elements (to at least <code>0.8–1.2 mm</code>) in Blender using the <strong>Solidify</strong> modifier.',
    },
  ],

  // ─── 18. GLB → OBJ ────────────────────────────────────────────────
  'glb-to-obj': [
    {
      question: 'How do I recover the embedded PNG textures and PBR maps that disappeared during GLB-to-OBJ conversion?',
      answerHtml:
        'Wavefront OBJ is a plain-text mesh specification that cannot bundle binary textures inside a single <code>.obj</code> file, and this browser pipeline normalizes the mesh through a <code>1e-5</code> vertex-welding pass with default shading. When you need the embedded albedo, roughness, or normal images intact, either open the <code>.glb</code> directly in Blender (<strong>File → External Data → Unpack Resources</strong>) or run <code>gltf-transform unpack</code>.',
    },
    {
      question: 'Why did a rigged or multi-node GLB scene flatten and lose bone weights or animations in OBJ?',
      answerHtml:
        'The Wavefront OBJ specification predates skeletal skinning, bone armatures, and animation keyframes—only static polygon coordinates, normals, and group records exist in OBJ. Static parent/child placements are baked when traversing the glTF scene, while armatures and keyframe tracks are omitted.',
    },
    {
      question: 'Why do hard-surface edges in a converted GLB-to-OBJ look softly pinched in Maya or 3ds Max?',
      answerHtml:
        'The converter welds shared vertex positions within <code>1e-5</code> and runs <code>computeVertexNormals()</code>, replacing split tangent-space normals with smooth averaged normals across 90-degree corners. In Maya use <strong>Mesh Display → Harden Edge</strong> (around 35°), or in Blender enable <strong>Smooth by Angle</strong> to restore crisp bevels and edges.',
    },
    {
      question: 'My GLB imported tiny into ZBrush or 3ds Max—what scale factor should I apply before exporting OBJ?',
      answerHtml:
        'Because glTF models are authored in meters (e.g., a 20 cm prop is <code>0.2</code> units), ZBrush and centimeter/millimeter DCC pipelines open them tiny. Expand <strong>Adjust Dimensions</strong> and apply <code>100×</code> (for centimeter pipelines like Maya/3ds Max) or <code>1000×</code> (for millimeter precision) before downloading the OBJ.',
    },
  ],

  // ─── 19. GLB → STEP ───────────────────────────────────────────────
  'glb-to-step': [
    {
      question: 'Why did a 0.5-meter GLB assembly turn into a microscopic 0.5 mm STEP part in SolidWorks?',
      answerHtml:
        'glTF stores dimensions in meters, whereas engineering CAD tools interpret raw numeric STEP geometry as millimeters by default. Check the live <strong>SIZE</strong> badge after dropping your <code>.glb</code>—if a 50 cm product displays <code>0.50 × 0.30 × 0.20 mm</code>, enter <code>1000</code> into <strong>Scale Multiplier</strong> under <strong>Adjust Dimensions</strong> so the STEP opens at <code>500 × 300 × 200 mm</code>.',
    },
    {
      question: 'My GLB has 80,000 triangles across five parts—how can I preserve finer edge detail in STEP without crashing?',
      answerHtml:
        'Because every triangle adds ~2.66 KB of STEP text, keeping the automatic <strong>Simplify to 20k triangles</strong> limit caps output near ~52 MB so browser WebAssembly and SolidWorks stay stable. If one overall 20k budget softens critical clips or mounting bosses, split the GLB into separate sub-parts in Blender and convert each component individually so each receives a full 20k-triangle budget.',
    },
    {
      question: 'Why do some web-downloaded GLBs fail right away with a parsing error before STEP conversion starts?',
      answerHtml:
        'Many Sketchfab and storefront GLBs use <strong>Draco</strong> (<code>KHR_draco_mesh_compression</code>) or <strong>Meshopt</strong> buffer compression, which our standalone worker <code>GLTFLoader</code> cannot decode without external WASM codecs. Decompress the file first via Blender (import GLB → export GLB with Compression off) or <code>gltf-transform copy --decode</code>, then convert to STEP.',
    },
    {
      question: 'What engineering work is a faceted GLB-to-STEP actually reliable for inside Fusion 360 or Creo?',
      answerHtml:
        'Because the converter applies glTF node <code>matrixWorld</code> transforms before building the faceted B-Rep, multi-mesh assemblies remain accurately positioned relative to one another. You cannot edit parametric fillets on triangular faces, yet the STEP works cleanly for spatial interference checks, keep-out volume checks, and sketching custom mounting brackets around the reference shape.',
    },
  ],

  // ─── 20. GLB → 3MF ────────────────────────────────────────────────
  'glb-to-3mf': [
    {
      question: 'Why does a Sketchfab or Spline GLB slice as a 1–2 mm crumb in Bambu Studio even though 3MF embeds unit tags?',
      answerHtml:
        'Our 3MF exporter writes <code>unit="millimeter"</code> directly onto the numeric vertex coordinates from the source GLB—and because glTF stores coordinates in <strong>meters</strong>, a <code>1.2 m</code> GLB prop becomes <code>1.2 mm</code> unless scaled. Check the <strong>SIZE (X × Y × Z mm)</strong> badge after dropping your <code>.glb</code>, then enter <code>1000</code> in <strong>Scale Multiplier</strong> (or type your desired tabletop height like <code>150 mm</code>).',
    },
    {
      question: 'Why did overlapping armor pieces or eyeballs in my GLB create holes or travel lines in the 3MF slicer preview?',
      answerHtml:
        'Game and web GLBs routinely overlap separate closed sub-meshes (like intersecting hair, shoulder pads, and torso) without boolean unioning them. Our 3MF exporter preserves all meshes cleanly in world space, which can cause double-extrusion or internal voids in some slicers unless handled. Either use <strong>Boolean Union / Voxel Remesh</strong> in Blender beforehand or enable your slicer’s <em>Repair / Make Manifold</em> option.',
    },
    {
      question: 'How do I print a textured PBR GLB in multi-color if 3MF doesn’t import image textures?',
      answerHtml:
        'Real-time GLB textures store continuous pixel shading rather than discrete filament paths. The converter strips shaders and outputs clean welded geometry with millimeter units so slicers import it error-free—use <strong>Color Painting</strong> (Smart Fill or brush) inside Bambu Studio, OrcaSlicer, or PrusaSlicer to map zones to your physical filament spools.',
    },
    {
      question: 'Why do thin capes, leaves, or single-sided cloth planes in a GLB disappear after slicing the 3MF?',
      answerHtml:
        'Screen renderers display zero-thickness single-sided meshes using <code>doubleSided</code> shader flags and alpha cutouts, which cannot physically exist on a 3D printer build plate. Give paper-thin sheets at least <code>0.8–1.2 mm</code> of real wall thickness using Blender’s <strong>Solidify</strong> modifier before converting to 3MF.',
    },
  ],

  // ─── 21. IGES → STL ───────────────────────────────────────────────
  'iges-to-stl': [
    {
      question: 'Why do legacy IGES files trigger "non-manifold" or "open surface" warnings in Cura and PrusaSlicer?',
      answerHtml:
        'Unlike modern solid STEP models, many older IGES archives (especially from Rhino, Alias, or CATIA V4) contain unsewn trimmed surface patches (Entity 144) rather than a closed watertight solid. OpenCASCADE tessellates the surfaces as-is, leaving zero-thickness boundary edges. Fix open shells with PrusaSlicer’s Windows repair / Netfabb fix, or first convert <a href="/iges-to-step" class="text-link hover:underline">IGES to STEP</a> to stitch and cap surfaces in CAD.',
    },
    {
      question: 'My IGES file contains 2D orthographic drawings, dimensions, and centerlines—why are they missing in the STL?',
      answerHtml:
        'IGES archives frequently mix 3D surface geometry with 2D drafting views, annotation callouts, and construction points. OpenCASCADE’s <code>IGESControl_Reader</code> translates 3D NURBS and analytic surfaces into B-Rep faces and skips non-solid 2D drafting annotations that cannot be represented in a triangle print mesh.',
    },
    {
      question: 'How do I fix a legacy US aerospace IGES that converted 25.4× too small into STL?',
      answerHtml:
        'IGES stores unit codes (such as <code>1 = Inches</code>, <code>2 = Millimeters</code>) inside its Global Section, and decades-old CAD exports occasionally misflag units—while STL carries no unit metadata at all. Inspect the live <strong>SIZE (X × Y × Z mm)</strong> badge after dropping your file; if a 6-inch bracket reads <code>6.0 × 4.0 × 2.0 mm</code>, click <strong>Inches → mm (25.4×)</strong> in <strong>Adjust Dimensions</strong>.',
    },
    {
      question: 'Curved holes or tiny NURBS fillets on a small IGES bracket look slightly faceted—how can I refine them?',
      answerHtml:
        'OpenCASCADE tessellates IGES faces with <code>0.1</code> linear chord deflection and <code>0.5 rad</code> (~28.6°) angular deflection. Because uniform scaling in <strong>Adjust Dimensions</strong> scales the mathematical B-Rep shape <em>before</em> tessellation, multiplying a tiny part by <code>10×</code> yields 10× finer relative linear accuracy—just rescale back to <code>10%</code> inside your slicer.',
    },
    {
      question: 'Is there any format difference between .igs and .iges extensions when converting to STL?',
      answerHtml:
        'No. Both <code>.igs</code> and <code>.iges</code> refer to the exact same ASCII Initial Graphics Exchange Specification format—<code>.igs</code> simply dates back to legacy 8.3 three-character filename limits. Both extensions invoke the same multi-root OpenCASCADE IGES reader pipeline.',
    },
  ],

  // ─── 22. IGES → OBJ ───────────────────────────────────────────────
  'iges-to-obj': [
    {
      question: 'Why do adjacent NURBS panels in a converted IGES-to-OBJ show flipped dark patches or visible seams in Blender?',
      answerHtml:
        'Legacy IGES files often store disconnected trimmed surface patches (Entity 144) whose individual UV surface normals point in inconsistent directions. Even though the converter checks OpenCASCADE face orientation and welds vertices (<code>1e-5</code>), un-stitched patches can still point inward. In Blender Edit Mode, press <code>A</code> then <code>Shift+N</code> (<strong>Recalculate Outside</strong>) and enable <strong>Smooth by Angle</strong>.',
    },
    {
      question: 'How can a tiny 4 MB IGES surface file expand into a 35 MB OBJ, and how do I lighten it for Blender?',
      answerHtml:
        'IGES stores continuous NURBS control points and knot vectors mathematically, taking minimal disk space, whereas OBJ expands those surfaces into explicit triangle meshes evaluated at <code>0.1</code> linear deflection. If a large assembly feels sluggish in your viewport, run Blender’s <strong>Decimate</strong> modifier (<em>Planar</em> for brackets, <em>Collapse</em> for organic surfaces) after importing.',
    },
    {
      question: 'My IGES archive held 30 separate sub-parts—how do I break the single OBJ back into individual objects?',
      answerHtml:
        'OpenCASCADE extracts all B-Rep faces into one welded <code>OBJExporter</code> mesh without IGES layer names or assembly nodes. In Blender, enter <strong>Edit Mode</strong>, select everything (<code>A</code>), and choose <strong>Separate → By Loose Parts</strong> (<code>P</code>) to automatically isolate every non-touching component for individual materials or animation.',
    },
    {
      question: 'Why can’t I preview my .igs file in the browser eye viewer before exporting to OBJ?',
      answerHtml:
        'The built-in Three.js previewer renders polygon meshes (STL, OBJ, 3MF, GLB) rather than raw NURBS mathematics. Dropping an <code>.igs</code> or <code>.iges</code> file still triggers OpenCASCADE analysis in the background worker so you can verify exact bounding-box dimensions and CAD face count—convert to OBJ and drop the output back in to inspect it in 3D.',
    },
  ],

  // ─── 23. IGES → STEP ──────────────────────────────────────────────
  'iges-to-step': [
    {
      question: 'Does IGES-to-STEP migration convert NURBS surfaces into triangle facets or preserve exact CAD math?',
      answerHtml:
        'It is a true lossless CAD-to-CAD translation—no triangle tessellation occurs. OpenCASCADE’s <code>IGESControl_Reader</code> maps NURBS surfaces (Entity 128), curves (Entity 126), and trimmed patches (Entity 144) into topological B-Rep shapes, and <code>STEPControl_Writer</code> serializes them directly as exact STEP <code>BSplineSurface</code>, <code>CylindricalSurface</code>, and <code>AdvancedFace</code> entities.',
    },
    {
      question: 'Why did SolidWorks or Fusion 360 open the migrated STEP as dozens of "Surface Bodies" instead of one Solid Body?',
      answerHtml:
        'Classic IGES archives commonly store disconnected surface shells rather than topologically stitched manifold solids (Entity 186). Translating IGES to STEP faithfully preserves those surface patches without fabricating missing geometry. Run <strong>Surface → Stitch</strong> in Fusion 360 (adjusting tolerance near <code>0.01–0.05 mm</code>) or <strong>Insert → Surface → Knit Surface</strong> (with <em>Create solid</em> checked) in SolidWorks to form an editable solid.',
    },
    {
      question: 'Why did layer colors, part numbers, and 2D drawing callouts disappear after migrating IGES to STEP?',
      answerHtml:
        'The WebAssembly pipeline transfers 3D topological geometry (<code>TopoDS_Shape</code> solids, shells, faces, and edge curves) via <code>STEPControl_AsIs</code>, intentionally omitting 2D drafting sheets, dimension text, construction axes, and vendor-specific IGES color/layer tables. Keep the source IGES alongside the STEP if you need historical drafting notes.',
    },
    {
      question: 'Why does IGES-to-STEP accept uniform presets like Inches → mm (25.4×) but skip non-uniform X/Y/Z stretching?',
      answerHtml:
        'Uniform scaling via OpenCASCADE’s <code>gp_Trsf.SetScale</code> transforms analytical cylinders, spheres, and B-spline knots cleanly without breaking circular arcs. Non-uniform axis stretching would warp true cylindrical faces into elliptical B-splines and corrupt solid topology, so only equal X/Y/Z scale multipliers apply to B-Rep-to-B-Rep migration.',
    },
    {
      question: 'Will older CAM software and modern cloud CAD platforms both open the generated STEP file?',
      answerHtml:
        'Yes. OpenCASCADE’s <code>STEPControl_Writer</code> outputs ISO 10303-21 ASCII STEP definitions (using standard <code>ADVANCED_BREP_SHAPE_REPRESENTATION</code> and <code>MANIFOLD_SURFACE_SHAPE_REPRESENTATION</code> blocks) compatible with SolidWorks, Fusion 360, FreeCAD, Onshape, Rhino, NX, Creo, and Mastercam.',
    },
  ],

  // ─── 24. IGES → 3MF ───────────────────────────────────────────────
  'iges-to-3mf': [
    {
      question: 'What happens if I convert an IGES made of open surface skins (like a car panel) directly to 3MF for printing?',
      answerHtml:
        'Open IGES surface patches have zero physical wall thickness, so tessellating them directly creates a non-manifold sheet that slicers cannot fill properly. For open surface archives, migrate <a href="/iges-to-step" class="text-link hover:underline">IGES to STEP</a> first, apply <strong>Thicken</strong> or <strong>Stitch</strong> in Fusion 360 or FreeCAD to create a solid wall (for example 2 mm thick), and then export to 3MF.',
    },
    {
      question: 'How do I fix a legacy US IGES part that opens 25.4× too small inside PrusaSlicer or Bambu Studio?',
      answerHtml:
        'Our 3MF exporter writes <code>unit="millimeter"</code> in <code>3D/3dmodel.model</code> using the extracted B-Rep dimensions. If an older inch-based IGES archive didn’t auto-scale on read, check the live <strong>SIZE (X × Y × Z mm)</strong> readout after dropping the file and apply the <strong>Inches → mm (25.4×)</strong> preset under <strong>Adjust Dimensions</strong> before converting.',
    },
    {
      question: 'My IGES file contains multiple historical brackets—can I arrange or print them individually from the 3MF?',
      answerHtml:
        'All extracted B-Rep faces are welded into a single contiguous mesh inside the 3MF package. Once opened in Bambu Studio, OrcaSlicer, or PrusaSlicer, right-click the model and select <strong>Split → To Objects</strong>—every physically separate component separates cleanly on the build plate.',
    },
    {
      question: 'Why convert legacy IGES archives directly to 3MF instead of the classic IGES → STEP → STL chain?',
      answerHtml:
        'Converting directly to 3MF saves two intermediate conversions while automatically welding boundary vertices across adjacent NURBS patches (<code>1e-5</code>), embedding explicit millimeter units in XML, and compressing the print archive via DEFLATE ZIP—delivering smaller, safer files for archival spare-part manufacturing.',
    },
  ],

  // ─── 25. IGES → GLB ───────────────────────────────────────────────
  'iges-to-glb': [
    {
      question: 'Why does an unscaled IGES assembly cause Z-fighting flicker or clip out of Three.js and Babylon.js cameras?',
      answerHtml:
        'IGES CAD files typically store coordinates in millimeters or inches—meaning a 2-meter assembly exports as <code>2,000</code> glTF units (which glTF viewers interpret as 2 kilometers!), blowing past default camera far planes and compressing depth-buffer precision. Expand <strong>Adjust Dimensions</strong> and apply <code>0.001</code> (for mm) or <code>0.0254</code> (if the SIZE badge reflects raw inches) before converting.',
    },
    {
      question: 'Why do certain surface patches look invisible from the outside or flip dark inside WebGL after IGES-to-GLB?',
      answerHtml:
        'Un-knitted IGES archives frequently contain loose trimmed NURBS surfaces whose mathematical normals point inward, causing WebGL backface culling to hide those faces. You can fix this immediately in Three.js by setting <code>material.side = THREE.DoubleSide</code>, or open the GLB in Blender and press <code>Shift+N</code> (<strong>Recalculate Outside</strong>) before re-exporting.',
    },
    {
      question: 'My IGES archive contains 2D orthographic blueprints or 3D wireframe curves—why did conversion report no geometry?',
      answerHtml:
        'Many legacy IGES exports carry only 2D drafting lines, centermarks, or 3D spaceframe curves (Entity 110/126) without surface skins. Generating a GLB triangle mesh requires 3D B-Rep surface faces (<code>TopAbs_FACE</code>); pure wireframe or 2D drafting IGES files must be surfaced or extruded in CAD before converting.',
    },
    {
      question: 'Why did an aerospace or automotive IGES part spawn miles from the camera in our web viewer?',
      answerHtml:
        'Vehicle and aircraft IGES parts are routinely saved in global carline or fuselage station coordinates (for example <code>X = 3500 mm</code> aft of the nose), rather than centered on <code>(0, 0, 0)</code>. When exported to GLB, that offset shifts the model far from the scene origin—recenter it in Blender (<strong>Origin to Geometry</strong>, then <code>Alt+G</code>) or via <code>geometry.center()</code> in Three.js.',
    },
  ],
};
