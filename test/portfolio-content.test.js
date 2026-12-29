const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
const js = fs.readFileSync(path.join(root, "script.js"), "utf8");

function check(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}: ${error.message}`);
    process.exitCode = 1;
  }
}

check("features the three selected flagship projects", () => {
  for (const name of ["BILMAGIC Pack &amp; Ship", "CAPHY", "Refon"]) {
    assert.ok(
      html.toLowerCase().includes(name.toLowerCase()),
      `missing ${name}`,
    );
  }
});

check("features the Agentic Coding Lab", () => {
  assert.ok(html.includes("The Agentic Coding Lab"), "missing lab title");
  assert.ok(
    html.includes("assets/images/projects/agentic-coding-lab.png"),
    "missing lab image",
  );
  assert.ok(
    html.includes("https://marldrean11-sketch.github.io/agentic-coding-lab/"),
    "missing live lab link",
  );
  assert.match(html, /alt="[^"]*Agentic Coding Lab[^"]*"/i);
});

check("contains working project source or demo links", () => {
  for (const href of [
    "https://bilmagic-pack-and-ship.vercel.app/",
    "https://github.com/marldrean11-sketch/caphy",
    "https://github.com/marldrean11-sketch/refon",
  ])
    assert.ok(html.includes(href), `missing ${href}`);
});

check("uses marl.io branding and the approved constellation background", () => {
  assert.match(html, /marl\.io/);
  assert.doesNotMatch(html, /marl\.dev/);
  assert.match(html, /id="constellation-field"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(css, /topographic contours|background-image:\s*url\("data:image\/svg\+xml/);
});

check("exposes accessible motion controls without adding a screen-reader canvas", () => {
  assert.match(html, /id="motion-toggle"[^>]*aria-label="Pause background animation"/);
  assert.match(html, /id="motion-status"[^>]*aria-live="polite"/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /requestAnimationFrame/);
  assert.match(js, /pointermove/);
});

check("uses a distinct jade-and-amber palette in light and dark themes", () => {
  assert.match(css, /--constellation-jade:\s*#087e67/i);
  assert.match(css, /--constellation-amber:\s*#a86628/i);
  assert.match(css, /html\[data-theme="dark"\][\s\S]*--constellation-jade:\s*#53edc2/i);
  assert.match(css, /--constellation-amber:\s*#ffc36a/i);
});

check("links RefOn to its verified live site", () => {
  assert.match(html, /href="https:\/\/refon-lake\.vercel\.app"/);
  assert.match(html, /Visit live website/);
});

check(
  "uses authentic project screenshots and the GitHub profile avatar",
  () => {
    const imagePaths = [
      "assets/images/projects/github-profile.jpg",
      "assets/images/projects/bilmagic-warehouse.webp",
      "assets/images/projects/caphy-icon.png",
            "assets/images/projects/refon-home.png",
            "assets/images/projects/agentic-coding-lab.png",
          ];
    for (const imagePath of imagePaths) {
      assert.ok(
        fs.existsSync(path.join(root, imagePath)),
        `missing asset ${imagePath}`,
      );
      assert.ok(html.includes(imagePath), `image not referenced: ${imagePath}`);
    }
    assert.match(html, /alt="[^"]*BILMAGIC[^"]*"/i);
    assert.match(html, /alt="[^"]*CAPHY[^"]*"/i);
    assert.match(html, /alt="[^"]*Refon[^"]*"/i);
    assert.match(html, /alt="[^"]*GitHub profile[^"]*"/i);
    assert.doesNotMatch(html, /box-one|listing-a/);
  },
);

check("removes unfinished placeholder links", () => {
  assert.doesNotMatch(
    html,
    /coming soon|href=["']#["']|href=["']#coming soon["']/i,
  );
});

check("does not publish unapproved OJT details", () => {
  assert.doesNotMatch(html, /Zhiyuan Enterprise|10\s*AM\s*[-–]\s*2\s*PM/i);
});

check(
  "uses valid paragraph structure and keeps CSS comments out of body content",
  () => {
    assert.doesNotMatch(html, /<p>\s*<p\b/i);
    const body = html.split("<body>")[1].split("</body>")[0];
    assert.doesNotMatch(body, /\/\*[\s\S]*?\*\//);
  },
);

check("provides keyboard-visible focus and reduced-motion support", () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

check("persists the selected color theme", () => {
  assert.match(js, /localStorage/);
});
