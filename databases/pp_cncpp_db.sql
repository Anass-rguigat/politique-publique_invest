-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: pp_cncpp_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `pp_cncpp_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `pp_cncpp_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `pp_cncpp_db`;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `entity_type` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `entity_id` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `timestamp` datetime NOT NULL,
  `meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  PRIMARY KEY (`id`),
  KEY `ix_audit_logs_action` (`action`),
  KEY `ix_audit_logs_entity_type` (`entity_type`),
  KEY `ix_audit_logs_user_id` (`user_id`),
  KEY `ix_audit_logs_entity_id` (`entity_id`),
  KEY `ix_audit_logs_timestamp` (`timestamp`),
  CONSTRAINT `audit_logs_chk_1` CHECK (json_valid(`meta`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `checklist_adoption_submissions`
--

DROP TABLE IF EXISTS `checklist_adoption_submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `checklist_adoption_submissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_checklist_adoption_submissions_status` (`status`),
  KEY `ix_checklist_adoption_submissions_user_id` (`user_id`),
  KEY `ix_checklist_adoption_submissions_deleted_at` (`deleted_at`),
  KEY `ix_checklist_adoption_submissions_department_id` (`department_id`),
  KEY `ix_checklist_adoption_submissions_politique_publique_id` (`politique_publique_id`),
  KEY `fk_checklist_adoption_submissions_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `checklist_adoption_submissions_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `checklist_adoption_submissions_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `checklist_adoption_submissions_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_checklist_adoption_submissions_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `checklist_adoption_submissions_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `checklist_adoption_submissions`
--

LOCK TABLES `checklist_adoption_submissions` WRITE;
/*!40000 ALTER TABLE `checklist_adoption_submissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `checklist_adoption_submissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` datetime NOT NULL,
  `is_archived` tinyint(1) NOT NULL,
  `archived_at` datetime DEFAULT NULL,
  `abbr` varchar(16) COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `ix_departments_archived_at` (`archived_at`),
  KEY `ix_departments_is_archived` (`is_archived`)
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Ministère de l\'Investissement, de la Convergence et de l\'Evaluation des Politiques Publiques','2026-08-20 19:37:57',0,NULL,'MICEPP');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `evaluation_notes`
--

DROP TABLE IF EXISTS `evaluation_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `evaluation_notes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_evaluation_notes_politique_publique_id` (`politique_publique_id`),
  KEY `ix_evaluation_notes_status` (`status`),
  KEY `ix_evaluation_notes_user_id` (`user_id`),
  KEY `ix_evaluation_notes_deleted_at` (`deleted_at`),
  KEY `ix_evaluation_notes_department_id` (`department_id`),
  KEY `fk_evaluation_notes_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `evaluation_notes_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `evaluation_notes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `evaluation_notes_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_evaluation_notes_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `evaluation_notes_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evaluation_notes`
--

LOCK TABLES `evaluation_notes` WRITE;
/*!40000 ALTER TABLE `evaluation_notes` DISABLE KEYS */;
/*!40000 ALTER TABLE `evaluation_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `formalisation_submissions`
--

DROP TABLE IF EXISTS `formalisation_submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `formalisation_submissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_formalisation_submissions_department_id` (`department_id`),
  KEY `ix_formalisation_submissions_status` (`status`),
  KEY `ix_formalisation_submissions_politique_publique_id` (`politique_publique_id`),
  KEY `ix_formalisation_submissions_deleted_at` (`deleted_at`),
  KEY `ix_formalisation_submissions_user_id` (`user_id`),
  KEY `fk_formalisation_submissions_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_formalisation_submissions_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `formalisation_submissions_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `formalisation_submissions_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `formalisation_submissions_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `formalisation_submissions_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `formalisation_submissions`
--

LOCK TABLES `formalisation_submissions` WRITE;
/*!40000 ALTER TABLE `formalisation_submissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `formalisation_submissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `interdependances`
--

DROP TABLE IF EXISTS `interdependances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `interdependances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_interdependances_status` (`status`),
  KEY `ix_interdependances_deleted_at` (`deleted_at`),
  KEY `ix_interdependances_department_id` (`department_id`),
  KEY `ix_interdependances_politique_publique_id` (`politique_publique_id`),
  KEY `ix_interdependances_user_id` (`user_id`),
  KEY `fk_interdependances_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_interdependances_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `interdependances_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `interdependances_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `interdependances_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `interdependances_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `interdependances`
--

LOCK TABLES `interdependances` WRITE;
/*!40000 ALTER TABLE `interdependances` DISABLE KEYS */;
/*!40000 ALTER TABLE `interdependances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_domains`
--

DROP TABLE IF EXISTS `obs_domains`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_domains` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `label` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `icon_key` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `intro_short` text COLLATE utf8mb4_general_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `department_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_obs_domains_slug` (`slug`),
  KEY `ix_obs_domains_department_id` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_domains`
--

LOCK TABLES `obs_domains` WRITE;
/*!40000 ALTER TABLE `obs_domains` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_domains` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parties_prenantes`
--

DROP TABLE IF EXISTS `parties_prenantes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parties_prenantes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_parties_prenantes_status` (`status`),
  KEY `ix_parties_prenantes_department_id` (`department_id`),
  KEY `ix_parties_prenantes_deleted_at` (`deleted_at`),
  KEY `ix_parties_prenantes_politique_publique_id` (`politique_publique_id`),
  KEY `ix_parties_prenantes_user_id` (`user_id`),
  KEY `fk_parties_prenantes_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_parties_prenantes_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `parties_prenantes_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `parties_prenantes_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `parties_prenantes_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `parties_prenantes_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parties_prenantes`
--

LOCK TABLES `parties_prenantes` WRITE;
/*!40000 ALTER TABLE `parties_prenantes` DISABLE KEYS */;
/*!40000 ALTER TABLE `parties_prenantes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `politiques_publiques`
--

DROP TABLE IF EXISTS `politiques_publiques`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `politiques_publiques` (
  `id` int NOT NULL AUTO_INCREMENT,
  `department_id` int NOT NULL,
  `created_by_user_id` int NOT NULL,
  `source` varchar(16) COLLATE utf8mb4_general_ci NOT NULL,
  `canonical_key` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `referentiel_title` varchar(512) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `policy_meta` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `domain_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_politique_dept_canonical` (`department_id`,`canonical_key`),
  KEY `ix_politiques_publiques_deleted_at` (`deleted_at`),
  KEY `ix_politiques_publiques_department_id` (`department_id`),
  KEY `ix_politiques_publiques_created_by_user_id` (`created_by_user_id`),
  KEY `ix_politiques_publiques_domain_id` (`domain_id`),
  CONSTRAINT `fk_politiques_publiques_domain_id` FOREIGN KEY (`domain_id`) REFERENCES `obs_domains` (`id`),
  CONSTRAINT `politiques_publiques_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `politiques_publiques_ibfk_2` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `politiques_publiques_chk_1` CHECK (json_valid(`policy_meta`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `politiques_publiques`
--

LOCK TABLES `politiques_publiques` WRITE;
/*!40000 ALTER TABLE `politiques_publiques` DISABLE KEYS */;
/*!40000 ALTER TABLE `politiques_publiques` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `problematiques`
--

DROP TABLE IF EXISTS `problematiques`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `problematiques` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_problematiques_politique_publique_id` (`politique_publique_id`),
  KEY `ix_problematiques_status` (`status`),
  KEY `ix_problematiques_user_id` (`user_id`),
  KEY `ix_problematiques_deleted_at` (`deleted_at`),
  KEY `ix_problematiques_department_id` (`department_id`),
  KEY `fk_problematiques_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_problematiques_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `problematiques_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `problematiques_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `problematiques_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `problematiques_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `problematiques`
--

LOCK TABLES `problematiques` WRITE;
/*!40000 ALTER TABLE `problematiques` DISABLE KEYS */;
/*!40000 ALTER TABLE `problematiques` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `risques`
--

DROP TABLE IF EXISTS `risques`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `risques` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_risques_politique_publique_id` (`politique_publique_id`),
  KEY `ix_risques_status` (`status`),
  KEY `ix_risques_user_id` (`user_id`),
  KEY `ix_risques_deleted_at` (`deleted_at`),
  KEY `ix_risques_department_id` (`department_id`),
  KEY `fk_risques_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_risques_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `risques_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `risques_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `risques_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `risques_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `risques`
--

LOCK TABLES `risques` WRITE;
/*!40000 ALTER TABLE `risques` DISABLE KEYS */;
/*!40000 ALTER TABLE `risques` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(80) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_roles_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'ADMIN','Role ADMIN'),(2,'CREATOR','Role CREATOR'),(3,'VALIDATOR','Role VALIDATOR');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token_version` int NOT NULL,
  `username` varchar(80) COLLATE utf8mb4_general_ci NOT NULL,
  `full_name` varchar(120) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `role_id` int NOT NULL,
  `department_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_users_username` (`username`),
  UNIQUE KEY `ix_users_email` (`email`),
  KEY `ix_users_department_id` (`department_id`),
  KEY `ix_users_role_id` (`role_id`),
  KEY `ix_users_is_active` (`is_active`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`),
  CONSTRAINT `users_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,0,'pp-admin','Administrateur MICEPP','admin@micepp.gov.ma','$2b$12$VrW/vZWeFtthV7pGPasAQ.JZ4Cf8MBx5gg3sW/X67Yt5.1iE4mkim',1,1,1,'2026-08-20 19:37:57','2026-08-20 19:37:57');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `validation_cadrage`
--

DROP TABLE IF EXISTS `validation_cadrage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `validation_cadrage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `politique_publique_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_validation_cadrage_politique_publique_id` (`politique_publique_id`),
  KEY `ix_validation_cadrage_status` (`status`),
  KEY `ix_validation_cadrage_user_id` (`user_id`),
  KEY `ix_validation_cadrage_deleted_at` (`deleted_at`),
  KEY `ix_validation_cadrage_department_id` (`department_id`),
  KEY `fk_validation_cadrage_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_validation_cadrage_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `validation_cadrage_ibfk_1` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `validation_cadrage_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `validation_cadrage_ibfk_3` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `validation_cadrage_chk_1` CHECK (json_valid(`payload`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `validation_cadrage`
--

LOCK TABLES `validation_cadrage` WRITE;
/*!40000 ALTER TABLE `validation_cadrage` DISABLE KEYS */;
/*!40000 ALTER TABLE `validation_cadrage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'pp_cncpp_db'
--

--
-- Dumping routines for database 'pp_cncpp_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-12  0:18:33
