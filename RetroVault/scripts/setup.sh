#!/bin/bash

set -e

echo "Generating RetroVault directory structure..."

# Frontend directories
mkdir -p public/icons
mkdir -p src/components
mkdir -p src/pages
mkdir -p src/styles

# Backend directories
mkdir -p server/database
mkdir -p server/routes

# Documentation directories
mkdir -p docs/storyboard
mkdir -p docs/testing
mkdir -p docs/diary

# SQL files
touch server/database/schema.sql
touch server/database/queries.sql

# Backend files
touch server/server.js

# Documentation files
touch docs/README.md

echo "RetroVault directory structure generated successfully."