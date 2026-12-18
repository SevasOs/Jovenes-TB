import os

CARPETAS_EXCLUIDAS = {
    ".venv", "venv", "node_modules", ".git",
    "__pycache__", "dist", "build", ".vscode", ".pytest_cache"
}
ARCHIVOS_EXCLUIDOS = {
    "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
    "proyecto_codigo.txt", "empaquetar.py"
}
EXTENSIONES_PERMITIDAS = {
    ".py", ".js", ".jsx", ".ts", ".tsx", ".html", ".css",
    ".md", ".txt", ".json", ".ini", ".yml", ".yaml", ".sql",
    ".ps1", ".sh", ".bat"
}
NOMBRES_PERMITIDOS = {".gitignore", ".env.example"}

raiz = "."
salida = "proyecto_codigo.txt"

with open(salida, "w", encoding="utf-8") as out:
    for carpeta_actual, subcarpetas, archivos in os.walk(raiz):
        subcarpetas[:] = sorted(d for d in subcarpetas if d not in CARPETAS_EXCLUIDAS)
        for nombre in sorted(archivos):
            if nombre in ARCHIVOS_EXCLUIDOS:
                continue
            if nombre.startswith(".env") and nombre != ".env.example":
                continue
            ext = os.path.splitext(nombre)[1].lower()
            if ext not in EXTENSIONES_PERMITIDAS and nombre not in NOMBRES_PERMITIDOS:
                continue

            ruta_completa = os.path.join(carpeta_actual, nombre)
            ruta_relativa = os.path.relpath(ruta_completa, raiz)
            out.write(f"\n\n{'=' * 60}\nFILE: {ruta_relativa}\n{'=' * 60}\n")
            try:
                with open(ruta_completa, "r", encoding="utf-8", errors="replace") as f:
                    out.write(f.read())
            except Exception as e:
                out.write(f"[Error leyendo archivo: {e}]\n")

print(f"Listo: se genero {salida}")