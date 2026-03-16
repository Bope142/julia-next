#!/bin/bash
# Script de démarrage julia-next - solutions pour problèmes npm/pnpm

cd "$(dirname "$0")"

echo "🚀 Démarrage de julia-next..."
echo ""

# Si erreur ETIMEDOUT : configurer un miroir npm plus rapide
setup_registry() {
  if [ -z "$(npm config get registry 2>/dev/null | grep -v 'npmjs.org')" ]; then
    echo "⚠️  Si les téléchargements bloquent (ETIMEDOUT), essayez :"
    echo "   pnpm config set registry https://registry.npmmirror.com"
    echo "   ou : npm config set registry https://registry.npmmirror.com"
  fi
}

# Fonction pour lancer le serveur
run_dev() {
  echo "▶ Démarrage du serveur de développement..."
  if command -v pnpm &> /dev/null; then
    pnpm run dev
  elif command -v yarn &> /dev/null; then
    yarn dev
  else
    npm run dev
  fi
}

# Si node_modules existe, lancer directement
if [ -d "node_modules" ]; then
  echo "✓ Dépendances déjà installées"
  run_dev
  exit 0
fi

# Sinon, installer les dépendances
echo "📦 Installation des dépendances..."
echo ""

# Essayer pnpm (rapide, fiable)
if command -v pnpm &> /dev/null; then
  echo "→ Utilisation de pnpm..."
  pnpm install && run_dev
  exit 0
fi

# Essayer yarn
if command -v yarn &> /dev/null; then
  echo "→ Utilisation de yarn..."
  yarn install && run_dev
  exit 0
fi

# Essayer bun (très rapide)
if command -v bun &> /dev/null; then
  echo "→ Utilisation de bun..."
  bun install && bun run dev
  exit 0
fi

# Fallback: npm avec options anti-blocage
echo "→ Utilisation de npm (avec --legacy-peer-deps --prefer-offline)..."
npm cache clean --force 2>/dev/null || true
npm install --legacy-peer-deps --prefer-offline --no-audit --no-fund

if [ -d "node_modules" ]; then
  run_dev
else
  echo ""
  echo "❌ L'installation a échoué. Essayez manuellement :"
  echo ""
  echo "  Option 1 - Installer pnpm (recommandé) :"
  echo "    npm install -g pnpm"
  echo "    ./start.sh"
  echo ""
  echo "  Option 2 - npm avec force :"
  echo "    npm cache clean --force"
  echo "    npm install --force"
  echo "    npm run dev"
  echo ""
  echo "  Option 3 - Installer yarn :"
  echo "    npm install -g yarn"
  echo "    yarn install"
  echo "    yarn dev"
  exit 1
fi
