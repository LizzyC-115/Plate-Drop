#!/bin/bash

# Read environment variables from .env file
source .env

# Add environment variables to Vercel
echo "Adding environment variables to Vercel..."

echo "$REACT_APP_FIREBASE_API_KEY" | vercel env add REACT_APP_FIREBASE_API_KEY production
echo "$REACT_APP_FIREBASE_AUTH_DOMAIN" | vercel env add REACT_APP_FIREBASE_AUTH_DOMAIN production
echo "$REACT_APP_FIREBASE_PROJECT_ID" | vercel env add REACT_APP_FIREBASE_PROJECT_ID production
echo "$REACT_APP_FIREBASE_STORAGE_BUCKET" | vercel env add REACT_APP_FIREBASE_STORAGE_BUCKET production
echo "$REACT_APP_FIREBASE_MESSAGING_SENDER_ID" | vercel env add REACT_APP_FIREBASE_MESSAGING_SENDER_ID production
echo "$REACT_APP_FIREBASE_APP_ID" | vercel env add REACT_APP_FIREBASE_APP_ID production

echo "Done! Environment variables added to Vercel."
