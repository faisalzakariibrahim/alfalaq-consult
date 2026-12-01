#!/usr/bin/env bash
pkill -f 'next-server' 2>/dev/null
pkill -f 'next start' 2>/dev/null
pkill -f 'mock-supabase.py' 2>/dev/null
sleep 1
