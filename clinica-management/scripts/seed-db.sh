#!/usr/bin/env bash
psql -h localhost -U clinic -d clinica -f db/init.sql
