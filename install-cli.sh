#!/bin/bash

# Ensure the CLI entry point is executable
chmod +x src/cli/index.ts

echo "Linking 'gentic' CLI globally..."

# Use bun to link the package and its bins globally
bun link

echo ""
echo "✅ gentic CLI is now registered globally!"
echo "You can now run it from any directory using the 'gentic' command."
echo "Try running: gentic --help"