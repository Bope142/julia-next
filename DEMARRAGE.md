# Démarrer julia-next

## Démarrage rapide

```bash
pnpm install
pnpm run dev
```

Ouvre **http://localhost:3000** (ou 3001 si 3000 est occupé).

---

## Problème : ETIMEDOUT / npm ou pnpm bloque

Si l’installation reste bloquée avec des erreurs **ETIMEDOUT**, c’est généralement un souci de réseau avec le registre npm. Voici plusieurs solutions possibles.

---

## Solution 1 : Changer le registre npm (recommandé)

Utilise un miroir plus accessible (Cloudflare, npmmirror) :

```bash
# Avec pnpm (recommandé)
pnpm config set registry https://registry.npmmirror.com

# Ou avec npm
npm config set registry https://registry.npmmirror.com
```

Puis installe et lance :

```bash
pnpm install
pnpm run dev
```

Ou, en global pour le registre Cloudflare :

```bash
pnpm config set registry https://registry.npmjs.cf
```

---

## Solution 2 : Augmenter le timeout

```bash
npm config set fetch-timeout 120000
pnpm config set network-timeout 120000
```

Puis réessaie `pnpm install`.

---

## Solution 3 : Script de démarrage

```bash
./start.sh
```

Le script essaie pnpm, yarn, puis npm avec des options de secours.

---

## Solution 4 : Installation manuelle

Dans le dossier du projet :

```bash
cd "/Users/lm/Desktop/MANUEL CLAUDE/julia-next"

# 1. Configurer un miroir (si réseau lent)
pnpm config set registry https://registry.npmmirror.com

# 2. Installer
pnpm install

# 3. Lancer
pnpm run dev
```

Ouvre ensuite : **http://localhost:3000**

---

## Dépannage

| Problème | Action |
|----------|--------|
| `ETIMEDOUT` | Changer le registre (Solution 1) |
| Port 3000 occupé | Next.js proposera le port 3001 |
| Pas de `pnpm` | `npm install -g pnpm` |
| `node_modules` manquant | Relancer `pnpm install` |
