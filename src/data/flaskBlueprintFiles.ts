import readmeRaw from "../../bharatbite_flask/README.md?raw";
import requirementsRaw from "../../bharatbite_flask/requirements.txt?raw";
import configRaw from "../../bharatbite_flask/config.py?raw";
import extensionsRaw from "../../bharatbite_flask/extensions.py?raw";
import modelsRaw from "../../bharatbite_flask/models.py?raw";
import seedRaw from "../../bharatbite_flask/seed.py?raw";
import appRaw from "../../bharatbite_flask/app.py?raw";
import baseHtmlRaw from "../../bharatbite_flask/templates/base.html?raw";
import indexHtmlRaw from "../../bharatbite_flask/templates/index.html?raw";
import styleCssRaw from "../../bharatbite_flask/static/css/style.css?raw";
import animCssRaw from "../../bharatbite_flask/static/css/animations.css?raw";
import respCssRaw from "../../bharatbite_flask/static/css/responsive.css?raw";
import mainJsRaw from "../../bharatbite_flask/static/js/main.js?raw";

export interface BlueprintFile {
  path: string;
  group: "Setup" | "Backend" | "Templates" | "Static";
  description: string;
  content: string;
}

export const FLASK_BLUEPRINT_FILES: BlueprintFile[] = [
  {
    path: "README.md",
    group: "Setup",
    description: "Complete VS Code setup, virtual environment commands, run steps, and troubleshooting.",
    content: readmeRaw,
  },
  {
    path: "requirements.txt",
    group: "Setup",
    description: "Pinned Python dependencies for Flask, SQLAlchemy, Flask-Login, Pillow, and ReportLab.",
    content: requirementsRaw,
  },
  {
    path: "app.py",
    group: "Backend",
    description: "Flask application factory serving Jinja2 templates and live SQLite REST endpoints.",
    content: appRaw,
  },
  {
    path: "config.py",
    group: "Backend",
    description: "SQLite database URI (instance/bharatbite.db), GST rate, and discount stacking policy.",
    content: configRaw,
  },
  {
    path: "extensions.py",
    group: "Backend",
    description: "Shared SQLAlchemy and Flask-Login instances preventing circular imports.",
    content: extensionsRaw,
  },
  {
    path: "models.py",
    group: "Backend",
    description: "Normalized Phase 1 tables: states, headquarters, categories, products, festival_offers.",
    content: modelsRaw,
  },
  {
    path: "seed.py",
    group: "Backend",
    description: "Seeds all 28 states, 8 UTs, 6 proposed HQs, categories, dishes, and festival configs.",
    content: seedRaw,
  },
  {
    path: "templates/base.html",
    group: "Templates",
    description: "Master Jinja2 layout with sticky header and exact required BharatBite footer.",
    content: baseHtmlRaw,
  },
  {
    path: "templates/index.html",
    group: "Templates",
    description: "Phase 1 landing template rendering states, HQs, food cards, and festival banner from SQLite.",
    content: indexHtmlRaw,
  },
  {
    path: "static/css/style.css",
    group: "Static",
    description: "Vanilla CSS3 design system with warm ivory, deep forest green, saffron, and gold tokens.",
    content: styleCssRaw,
  },
  {
    path: "static/css/animations.css",
    group: "Static",
    description: "Original CSS keyframes for hero reveals, cards, floating visual, and festival shimmer.",
    content: animCssRaw,
  },
  {
    path: "static/css/responsive.css",
    group: "Static",
    description: "Responsive CSS Grid and mobile navigation breakpoints.",
    content: respCssRaw,
  },
  {
    path: "static/js/main.js",
    group: "Static",
    description: "Vanilla ES6+ JavaScript fetching /api/products?state=<code> from SQLite on selection.",
    content: mainJsRaw,
  },
];
