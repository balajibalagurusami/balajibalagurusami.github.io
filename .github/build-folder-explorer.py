"""Build static, searchable folder views for the WILP Pages deployment."""

from collections import defaultdict
from html import escape
from pathlib import Path, PurePosixPath
from posixpath import relpath
import re
import subprocess
from urllib.parse import quote

EXPLORER = PurePosixPath("browse")
PRIVATE_FOLDERS = {
    PurePosixPath("admin"),
    PurePosixPath("cv-builder/cloud-api"),
    PurePosixPath("steel-model/backend"),
}
FILE_TYPES = {
    ".html": "Web page", ".pdf": "PDF", ".svg": "Image", ".png": "Image",
    ".jpg": "Image", ".jpeg": "Image", ".webp": "Image", ".mp4": "Video",
    ".mp3": "Audio", ".zip": "Archive", ".xlsx": "Spreadsheet", ".json": "JSON",
    ".md": "Markdown", ".js": "JavaScript", ".css": "Stylesheet",
}
CSS = """
*{box-sizing:border-box}
:root{font:16px/1.5 system-ui,sans-serif;color-scheme:light dark;--bg:#f4f7fb;--card:#fff;--text:#172232;--muted:#4b5c72;--line:#d5deea;--accent:#1359a6}
@media(prefers-color-scheme:dark){:root{--bg:#111822;--card:#1b2532;--text:#edf4ff;--muted:#b3c0d1;--line:#39485b;--accent:#a3cdff}}
body{margin:0;background:var(--bg);color:var(--text)}
main{width:min(58rem,calc(100% - 2rem));margin:2.5rem auto}
a{color:var(--accent);overflow-wrap:anywhere}
nav{display:flex;align-items:center;flex-wrap:wrap;gap:.45rem;color:var(--muted)}
h1{font-size:clamp(1.65rem,5vw,2.4rem);margin:.65rem 0;overflow-wrap:anywhere}
.actions{display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin:1rem 0}
label{display:flex;align-items:center;gap:.6rem}
input{min-width:0;font:inherit;color:inherit;border:1px solid var(--line);border-radius:.5rem;background:var(--card);padding:.4rem .6rem}
ul{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:.75rem;background:var(--card)}
li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.65rem;padding:.65rem .8rem;align-items:center}
li[hidden]{display:none}
li+li{border-top:1px solid var(--line)}
li a{display:flex;gap:.6rem;align-items:center;text-decoration:none}
li a:hover,li a:focus-visible{text-decoration:underline}
li small,#folder-count{color:var(--muted)}
.icon{flex:none;width:1.15rem;height:1.15rem;fill:currentColor}
"""
FILTER = """
const filter=document.getElementById('folder-filter');
const rows=Array.from(document.querySelectorAll('#folder-items li'));
const count=document.getElementById('folder-count');
function update(){
 const term=filter.value.trim().toLocaleLowerCase();
 let visible=0;
 for(const row of rows){
  row.hidden=!row.dataset.name.toLocaleLowerCase().includes(term);
  if(!row.hidden)visible++;
 }
 count.textContent=visible===0?'No matching items':visible+(visible===1?' item':' items');
}
filter.addEventListener('input',update);
update();
"""
ICONS = {
    "folder": "M2 4h7l2 2h11v13H2z",
    "file": "M5 2h9l5 5v15H5zM14 3v5h5",
}


def href(source, destination, directory=False):
    """Use relative URLs so the explorer works with either Pages hostname."""
    result = quote(relpath(destination.as_posix(), source.as_posix()), safe="/")
    return escape(result + "/" if directory else result, quote=True)


def browse_path(folder, published_indexes):
    if folder == PurePosixPath(".") or folder in published_indexes:
        return EXPLORER / folder
    return folder


def generate_page(folder, destination, folders, files, published_indexes):
    ancestors = list(reversed(folder.parents)) if folder.parts else []
    crumbs = "".join(
        f'<a href="{href(destination, browse_path(parent, published_indexes), True)}">'
        f'{escape(parent.name or "WILP files")}</a><span aria-hidden="true">/</span>'
        for parent in ancestors
    )
    name = escape(folder.name or "WILP files")
    open_page = (
        f'<a href="{href(destination, folder, True)}">Open landing page</a>'
        if folder in published_indexes else ""
    )
    entries = []
    for child, is_folder in [
        *((child, True) for child in sorted(folders, key=lambda p: p.name.casefold())),
        *((child, False) for child in sorted(files, key=lambda p: p.name.casefold())),
    ]:
        kind = "Folder" if is_folder else FILE_TYPES.get(child.suffix.lower(), "File")
        url = href(destination, browse_path(child, published_indexes) if is_folder else child, is_folder)
        icon = ICONS["folder" if is_folder else "file"]
        label = escape(child.name, quote=True)
        entries.append(
            f'<li data-name="{label}"><a href="{url}">'
            f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="{icon}"/></svg>'
            f'<span>{label}</span></a><small>{kind}</small></li>'
        )
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} · WILP files</title><style>{CSS}</style></head>
<body><main><nav aria-label="Folder path">{crumbs}<span aria-current="page">{name}</span></nav>
<h1>{name}</h1>
<div class="actions">{open_page}<label>Filter files <input id="folder-filter" type="search"></label>
<span id="folder-count" aria-live="polite">{len(entries)} items</span></div>
<ul id="folder-items">{''.join(entries)}</ul>
</main><script>{FILTER}</script></body></html>
"""


def publish_folders():
    tracked = subprocess.check_output(["git", "ls-files", "-z"])
    paths = [PurePosixPath(name) for name in tracked.decode("utf-8").split("\0") if name]
    if any(path.parts[0] == EXPLORER.name for path in paths):
        raise ValueError("The browse directory is reserved for the generated explorer.")

    files = defaultdict(set)
    children = defaultdict(set)
    for path in paths:
        if any(part.startswith(".") for part in path.parts):
            continue
        if any(path.is_relative_to(prefix) for prefix in PRIVATE_FOLDERS):
            continue
        if path.name in {"_headers", "_redirects", "CNAME"} or not Path(path).is_file():
            continue
        files[path.parent].add(path)
        for folder in path.parents:
            if folder.parts:
                children[folder.parent].add(folder)

    published_indexes = {folder for folder, entries in files.items() if folder / "index.html" in entries}
    folder_count = 0
    for folder in sorted(files.keys() | children.keys()):
        destination = browse_path(folder, published_indexes)
        output = Path(destination / "index.html")
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(
            generate_page(folder, destination, children[folder], files[folder], published_indexes),
            encoding="utf-8",
        )
        folder_count += 1
        if folder in published_indexes:
            homepage = Path(folder / "index.html")
            original = homepage.read_text(encoding="utf-8")
            link = (f'<nav aria-label="Folder explorer" style="padding:1rem;text-align:center">'
                    f'<a href="{href(folder, destination, True)}">Browse this folder</a></nav>')
            end_tags = list(re.finditer(r"</body\s*>", original, re.IGNORECASE))
            if end_tags:
                end = end_tags[-1].start()
                homepage.write_text(original[:end] + "\n" + link + "\n" + original[end:], encoding="utf-8")
    print(f"Generated {folder_count} WILP folder listings.")


if __name__ == "__main__":
    publish_folders()
