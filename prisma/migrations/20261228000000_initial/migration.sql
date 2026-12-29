-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "WorkoutCategory" AS ENUM ('ARMS', 'CHEST', 'LEGS', 'CARDIO', 'CORE');

-- CreateEnum
CREATE TYPE "SkincareItem" AS ENUM ('SUNSCREEN', 'MOISTURIZER', 'CLEANSER', 'BODY_WASH', 'SERUM', 'BODY_LOTION', 'LIP_BALM');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Challenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyLog" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "steps" INTEGER,
    "workoutCategories" "WorkoutCategory"[],
    "workoutMinutes" INTEGER,
    "amlaJuice" BOOLEAN NOT NULL DEFAULT false,
    "oatsAndEggs" BOOLEAN NOT NULL DEFAULT false,
    "proteinGrams" INTEGER,
    "fiberTargetMet" BOOLEAN NOT NULL DEFAULT false,
    "probiotic" BOOLEAN NOT NULL DEFAULT false,
    "skincareItems" "SkincareItem"[],
    "faceMask" BOOLEAN NOT NULL DEFAULT false,
    "hairWash" BOOLEAN NOT NULL DEFAULT false,
    "hairMask" BOOLEAN NOT NULL DEFAULT false,
    "hairCombed" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkoutPlanDay" (
    "challengeId" TEXT NOT NULL,
    "weekday" INTEGER NOT NULL,
    "categories" "WorkoutCategory"[],

    CONSTRAINT "WorkoutPlanDay_pkey" PRIMARY KEY ("challengeId","weekday")
);

-- CreateTable
CREATE TABLE "Prize" (
    "challengeId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "claimedAt" TIMESTAMP(3),

    CONSTRAINT "Prize_pkey" PRIMARY KEY ("challengeId","key")
);

-- CreateIndex
CREATE UNIQUE INDEX "Challenge_userId_slug_key" ON "Challenge"("userId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "DailyLog_challengeId_date_key" ON "DailyLog"("challengeId", "date");

-- AddForeignKey
ALTER TABLE "Challenge" ADD CONSTRAINT "Challenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyLog" ADD CONSTRAINT "DailyLog_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutPlanDay" ADD CONSTRAINT "WorkoutPlanDay_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prize" ADD CONSTRAINT "Prize_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

