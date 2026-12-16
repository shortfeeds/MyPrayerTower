-- Safe additive migration: add EDUCATION to PrayerCategory enum
ALTER TYPE "public"."PrayerCategory" ADD VALUE IF NOT EXISTS 'EDUCATION';
