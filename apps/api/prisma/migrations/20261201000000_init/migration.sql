-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Article" AS ENUM ('DER', 'DIE', 'DAS');

-- CreateEnum
CREATE TYPE "PartOfSpeech" AS ENUM ('NOUN', 'VERB', 'ADJECTIVE', 'ADVERB', 'PRONOUN', 'ARTICLE', 'PREPOSITION', 'CONJUNCTION', 'INTERJECTION', 'NUMERAL', 'OTHER');

-- CreateEnum
CREATE TYPE "DefinitionSource" AS ENUM ('DICTIONARY', 'AI', 'COMMUNITY');

-- CreateEnum
CREATE TYPE "ExampleSource" AS ENUM ('DICTIONARY', 'AI', 'COMMUNITY');

-- CreateEnum
CREATE TYPE "ContributionType" AS ENUM ('WORD', 'TRANSLATION', 'DEFINITION', 'EXAMPLE');

-- CreateEnum
CREATE TYPE "UserWordStatus" AS ENUM ('NEW', 'LEARNING', 'MASTERED');

-- CreateEnum
CREATE TYPE "UserWordAddedVia" AS ENUM ('MANUAL', 'READING', 'SEARCH');

-- CreateEnum
CREATE TYPE "ReadingSourceType" AS ENUM ('WEBPAGE', 'TEXT');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "display_name" VARCHAR(100),
    "native_language" VARCHAR(10) NOT NULL DEFAULT 'tr',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_settings" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "learning_language" VARCHAR(10) NOT NULL DEFAULT 'de',
    "translation_language" VARCHAR(10) NOT NULL DEFAULT 'tr',
    "daily_word_goal" INTEGER NOT NULL DEFAULT 10,
    "daily_review_goal" INTEGER NOT NULL DEFAULT 20,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Europe/Berlin',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "words" (
    "id" UUID NOT NULL,
    "language" VARCHAR(10) NOT NULL DEFAULT 'de',
    "lemma" VARCHAR(255) NOT NULL,
    "normalized_lemma" VARCHAR(255) NOT NULL,
    "part_of_speech" "PartOfSpeech" NOT NULL,
    "article" "Article",
    "plural_form" VARCHAR(255),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "words_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "word_translations" (
    "id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "language" VARCHAR(10) NOT NULL,
    "translation" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "word_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "definitions" (
    "id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "language" VARCHAR(10) NOT NULL,
    "definition" TEXT NOT NULL,
    "source_type" "DefinitionSource" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "word_examples" (
    "id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "sentence" TEXT NOT NULL,
    "translation" TEXT,
    "difficulty_level" VARCHAR(10),
    "source_type" "ExampleSource" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "word_examples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "word_contributions" (
    "id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "user_id" UUID,
    "contribution_type" "ContributionType" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "word_contributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_words" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "status" "UserWordStatus" NOT NULL DEFAULT 'NEW',
    "added_via" "UserWordAddedVia" NOT NULL DEFAULT 'MANUAL',
    "added_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_reviewed_at" TIMESTAMPTZ(3),
    "next_review_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_words_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "total_words" INTEGER NOT NULL DEFAULT 0,
    "correct_answers" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "review_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_logs" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "user_word_id" UUID NOT NULL,
    "answer_correct" BOOLEAN NOT NULL,
    "response_time_ms" INTEGER,
    "reviewed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "word_collections" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "word_collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "word_collection_items" (
    "id" UUID NOT NULL,
    "collection_id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "added_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "word_collection_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_sources" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "source_type" "ReadingSourceType" NOT NULL,
    "url" TEXT,
    "title" VARCHAR(500),
    "language" VARCHAR(10),
    "content_hash" VARCHAR(64),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reading_sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_source_words" (
    "id" UUID NOT NULL,
    "reading_source_id" UUID NOT NULL,
    "word_id" UUID NOT NULL,
    "context_sentence" TEXT,
    "selected_text" VARCHAR(255) NOT NULL,
    "collected_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reading_source_words_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_settings_user_id_key" ON "user_settings"("user_id");

-- CreateIndex
CREATE INDEX "words_normalized_lemma_idx" ON "words"("normalized_lemma");

-- CreateIndex
CREATE UNIQUE INDEX "words_language_normalized_lemma_part_of_speech_key" ON "words"("language", "normalized_lemma", "part_of_speech");

-- CreateIndex
CREATE UNIQUE INDEX "word_translations_word_id_language_translation_key" ON "word_translations"("word_id", "language", "translation");

-- CreateIndex
CREATE INDEX "word_contributions_word_id_created_at_idx" ON "word_contributions"("word_id", "created_at");

-- CreateIndex
CREATE INDEX "word_contributions_user_id_created_at_idx" ON "word_contributions"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "user_words_user_id_next_review_at_idx" ON "user_words"("user_id", "next_review_at");

-- CreateIndex
CREATE UNIQUE INDEX "user_words_user_id_word_id_key" ON "user_words"("user_id", "word_id");

-- CreateIndex
CREATE INDEX "review_sessions_user_id_started_at_idx" ON "review_sessions"("user_id", "started_at");

-- CreateIndex
CREATE INDEX "review_logs_user_word_id_reviewed_at_idx" ON "review_logs"("user_word_id", "reviewed_at");

-- CreateIndex
CREATE UNIQUE INDEX "word_collections_user_id_name_key" ON "word_collections"("user_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "word_collection_items_collection_id_word_id_key" ON "word_collection_items"("collection_id", "word_id");

-- CreateIndex
CREATE INDEX "reading_sources_user_id_created_at_idx" ON "reading_sources"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "reading_sources_user_id_url_key" ON "reading_sources"("user_id", "url");

-- CreateIndex
CREATE UNIQUE INDEX "reading_sources_user_id_content_hash_key" ON "reading_sources"("user_id", "content_hash");

-- CreateIndex
CREATE INDEX "reading_source_words_reading_source_id_collected_at_idx" ON "reading_source_words"("reading_source_id", "collected_at");

-- CreateIndex
CREATE INDEX "reading_source_words_word_id_collected_at_idx" ON "reading_source_words"("word_id", "collected_at");

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_translations" ADD CONSTRAINT "word_translations_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "definitions" ADD CONSTRAINT "definitions_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_examples" ADD CONSTRAINT "word_examples_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_contributions" ADD CONSTRAINT "word_contributions_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_contributions" ADD CONSTRAINT "word_contributions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_words" ADD CONSTRAINT "user_words_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_words" ADD CONSTRAINT "user_words_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_sessions" ADD CONSTRAINT "review_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_logs" ADD CONSTRAINT "review_logs_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "review_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_logs" ADD CONSTRAINT "review_logs_user_word_id_fkey" FOREIGN KEY ("user_word_id") REFERENCES "user_words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_collections" ADD CONSTRAINT "word_collections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_collection_items" ADD CONSTRAINT "word_collection_items_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "word_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "word_collection_items" ADD CONSTRAINT "word_collection_items_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_sources" ADD CONSTRAINT "reading_sources_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_source_words" ADD CONSTRAINT "reading_source_words_reading_source_id_fkey" FOREIGN KEY ("reading_source_id") REFERENCES "reading_sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_source_words" ADD CONSTRAINT "reading_source_words_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "words"("id") ON DELETE CASCADE ON UPDATE CASCADE;
