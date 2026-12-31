import sys,os,zipfile
src,dst=sys.argv[1:]; os.makedirs(dst,exist_ok=True); os.chdir(dst)
if src.endswith('.zip'): zipfile.ZipFile(src).extractall('.')
else:
    import libarchive; libarchive.extract_file(src, libarchive.extract.EXTRACT_SECURE_NODOTDOT|libarchive.extract.EXTRACT_SECURE_SYMLINKS)
