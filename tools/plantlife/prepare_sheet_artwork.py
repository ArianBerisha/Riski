"""Prepare individually authorized P&ID images. Never commits, publishes or deploys anything.
Run from repository root: python tools/plantlife/prepare_sheet_artwork.py ORIGINAL.pdf --authorized-pages 1 2
Only pass pages for which original artwork distribution has been authorized by the rights holder.
Requires PyMuPDF and Pillow. Use the same reviewed document as the anchor audit.
"""
import argparse,hashlib,json
from pathlib import Path
from io import BytesIO

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('pdf',type=Path);parser.add_argument('--authorized-pages',type=int,nargs='+',choices=range(1,7),required=True);args=parser.parse_args()
    data=args.pdf.read_bytes()
    if hashlib.sha256(data).hexdigest()!='d565e52328eb212ab5148f2e38f72c5194c1b75f664a6e3599123b5ad9aeb896':parser.error('Document digest does not match the reviewed sheet set')
    import fitz
    from PIL import Image
    root=Path(__file__).resolve().parents[2];dest=root/'data/plantlife/sheets';manifest=root/'src/plantlife/route-b/lab-sheet-assets.mjs';pages={}
    with fitz.open(stream=data,filetype='pdf') as doc:
        if len(doc)!=6:parser.error('Expected six sheets')
        dest.mkdir(exist_ok=True,parents=True)
        for n in sorted(set(args.authorized_pages)):
            pix=doc[n-1].get_pixmap(matrix=fitz.Matrix(2.5,2.5),alpha=False);im=Image.open(BytesIO(pix.tobytes('png')))
            if im.height>im.width:im=im.transpose(Image.Transpose.ROTATE_270)
            path=dest/f'sheet-{n}.png';im.save(path,optimize=True);pages[n]=path.relative_to(root).as_posix()
    manifest.write_text('// Approved source pages only; paths relative to engineering.html.\nexport const publishedSheets = '+json.dumps(pages,indent=2)+';\n',encoding='utf-8')
if __name__=='__main__':main()
