-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: pp_admin_db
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
-- Current Database: `pp_admin_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `pp_admin_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `pp_admin_db`;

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
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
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
INSERT INTO `departments` VALUES (1,'Ministère de l\'Investissement, de la Convergence et de l\'Evaluation des Politiques Publiques','2026-08-20 19:37:55',0,NULL,'MICEPP');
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
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recipient_id` int NOT NULL,
  `department_id` int NOT NULL,
  `entity_type` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `entity_id` int NOT NULL,
  `message` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `is_read` tinyint(1) NOT NULL,
  `is_resolved` tinyint(1) NOT NULL,
  `created_at` datetime NOT NULL,
  `resolved_at` datetime DEFAULT NULL,
  `actor_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_notifications_is_read` (`is_read`),
  KEY `ix_notifications_entity_id` (`entity_id`),
  KEY `ix_notifications_department_id` (`department_id`),
  KEY `ix_notifications_is_resolved` (`is_resolved`),
  KEY `ix_notifications_recipient_id` (`recipient_id`),
  KEY `ix_notifications_entity_type` (`entity_type`),
  KEY `ix_notifications_actor_user_id` (`actor_user_id`),
  CONSTRAINT `fk_notifications_actor_user_id` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`id`),
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_cartography_nodes`
--

DROP TABLE IF EXISTS `obs_cartography_nodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_cartography_nodes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `obs_domain_id` int NOT NULL,
  `parent_id` int DEFAULT NULL,
  `label` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_obs_cartography_nodes_obs_domain_id` (`obs_domain_id`),
  KEY `ix_obs_cartography_nodes_parent_id` (`parent_id`),
  CONSTRAINT `obs_cartography_nodes_ibfk_1` FOREIGN KEY (`obs_domain_id`) REFERENCES `obs_domains` (`id`) ON DELETE CASCADE,
  CONSTRAINT `obs_cartography_nodes_ibfk_2` FOREIGN KEY (`parent_id`) REFERENCES `obs_cartography_nodes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_cartography_nodes`
--

LOCK TABLES `obs_cartography_nodes` WRITE;
/*!40000 ALTER TABLE `obs_cartography_nodes` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_cartography_nodes` ENABLE KEYS */;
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
  KEY `ix_obs_domains_department_id` (`department_id`),
  CONSTRAINT `fk_obs_domains_department_id` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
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
-- Table structure for table `obs_ministries`
--

DROP TABLE IF EXISTS `obs_ministries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_ministries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `abbr` varchar(16) COLLATE utf8mb4_general_ci NOT NULL,
  `label` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `icon_key` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_obs_ministries_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_ministries`
--

LOCK TABLES `obs_ministries` WRITE;
/*!40000 ALTER TABLE `obs_ministries` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_ministries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_policies`
--

DROP TABLE IF EXISTS `obs_policies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_policies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(128) COLLATE utf8mb4_general_ci NOT NULL,
  `title` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `domain_id` int DEFAULT NULL,
  `ministry_id` int DEFAULT NULL,
  `sort_order_domain` int NOT NULL,
  `sort_order_ministry` int NOT NULL,
  `display_profile` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `policy_context_plain` text COLLATE utf8mb4_general_ci,
  `strategic_horizon` varchar(32) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `department_id` int DEFAULT NULL,
  `politique_publique_id` int DEFAULT NULL,
  `workflow_status` varchar(32) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'published',
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `published_at` datetime DEFAULT NULL,
  `published_by_user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_obs_policies_slug` (`slug`),
  KEY `ix_obs_policies_domain_id` (`domain_id`),
  KEY `ix_obs_policies_ministry_id` (`ministry_id`),
  KEY `ix_obs_policies_created_by_user_id` (`created_by_user_id`),
  KEY `ix_obs_policies_department_id` (`department_id`),
  KEY `ix_obs_policies_politique_publique_id` (`politique_publique_id`),
  KEY `ix_obs_policies_workflow_status` (`workflow_status`),
  KEY `ix_obs_policies_published_by_user_id` (`published_by_user_id`),
  CONSTRAINT `fk_obs_policies_created_by_user_id` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_obs_policies_department_id` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `fk_obs_policies_politique_publique_id` FOREIGN KEY (`politique_publique_id`) REFERENCES `politiques_publiques` (`id`),
  CONSTRAINT `fk_obs_policies_published_by_user_id` FOREIGN KEY (`published_by_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `obs_policies_ibfk_1` FOREIGN KEY (`domain_id`) REFERENCES `obs_domains` (`id`),
  CONSTRAINT `obs_policies_ibfk_2` FOREIGN KEY (`ministry_id`) REFERENCES `obs_ministries` (`id`),
  CONSTRAINT `ck_obs_policy_parent` CHECK (((`domain_id` is not null) or (`ministry_id` is not null)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_policies`
--

LOCK TABLES `obs_policies` WRITE;
/*!40000 ALTER TABLE `obs_policies` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_policies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_policy_interdependence_entries`
--

DROP TABLE IF EXISTS `obs_policy_interdependence_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_policy_interdependence_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `obs_policy_id` int NOT NULL,
  `label` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `department` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `link_type` varchar(32) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `sort_order` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_obs_policy_interdependence_entries_obs_policy_id` (`obs_policy_id`),
  CONSTRAINT `obs_policy_interdependence_entries_ibfk_1` FOREIGN KEY (`obs_policy_id`) REFERENCES `obs_policies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_policy_interdependence_entries`
--

LOCK TABLES `obs_policy_interdependence_entries` WRITE;
/*!40000 ALTER TABLE `obs_policy_interdependence_entries` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_policy_interdependence_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_policy_risk_entries`
--

DROP TABLE IF EXISTS `obs_policy_risk_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_policy_risk_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `obs_policy_id` int NOT NULL,
  `title` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `impact` int NOT NULL,
  `probability` int NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `template_key` varchar(16) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `sort_order` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_obs_policy_risk_entries_obs_policy_id` (`obs_policy_id`),
  CONSTRAINT `obs_policy_risk_entries_ibfk_1` FOREIGN KEY (`obs_policy_id`) REFERENCES `obs_policies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_policy_risk_entries`
--

LOCK TABLES `obs_policy_risk_entries` WRITE;
/*!40000 ALTER TABLE `obs_policy_risk_entries` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_policy_risk_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_policy_stakeholder_entries`
--

DROP TABLE IF EXISTS `obs_policy_stakeholder_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_policy_stakeholder_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `obs_policy_id` int NOT NULL,
  `ring_level` int NOT NULL,
  `actor_code` varchar(128) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `sort_order` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_obs_policy_stakeholder_entries_obs_policy_id` (`obs_policy_id`),
  CONSTRAINT `obs_policy_stakeholder_entries_ibfk_1` FOREIGN KEY (`obs_policy_id`) REFERENCES `obs_policies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_policy_stakeholder_entries`
--

LOCK TABLES `obs_policy_stakeholder_entries` WRITE;
/*!40000 ALTER TABLE `obs_policy_stakeholder_entries` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_policy_stakeholder_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_portal_news_items`
--

DROP TABLE IF EXISTS `obs_portal_news_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_portal_news_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `published_on` date NOT NULL,
  `image_path` varchar(512) COLLATE utf8mb4_general_ci NOT NULL,
  `image_file_name` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `resource_type` varchar(16) COLLATE utf8mb4_general_ci NOT NULL,
  `external_url` varchar(1024) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `document_path` varchar(512) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `document_file_name` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_obs_portal_news_items_published_on` (`published_on`),
  KEY `ix_obs_portal_news_items_resource_type` (`resource_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_portal_news_items`
--

LOCK TABLES `obs_portal_news_items` WRITE;
/*!40000 ALTER TABLE `obs_portal_news_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_portal_news_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_portal_page_content`
--

DROP TABLE IF EXISTS `obs_portal_page_content`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_portal_page_content` (
  `id` int NOT NULL AUTO_INCREMENT,
  `page_key` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `content_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `page_key` (`page_key`),
  UNIQUE KEY `ix_obs_portal_page_content_page_key` (`page_key`),
  CONSTRAINT `obs_portal_page_content_chk_1` CHECK (json_valid(`content_json`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_portal_page_content`
--

LOCK TABLES `obs_portal_page_content` WRITE;
/*!40000 ALTER TABLE `obs_portal_page_content` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_portal_page_content` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `obs_reference_years`
--

DROP TABLE IF EXISTS `obs_reference_years`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `obs_reference_years` (
  `id` int NOT NULL AUTO_INCREMENT,
  `year` int NOT NULL,
  `is_default` tinyint(1) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_obs_reference_years_year` (`year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `obs_reference_years`
--

LOCK TABLES `obs_reference_years` WRITE;
/*!40000 ALTER TABLE `obs_reference_years` DISABLE KEYS */;
/*!40000 ALTER TABLE `obs_reference_years` ENABLE KEYS */;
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
INSERT INTO `users` VALUES (1,0,'pp-admin','Administrateur MICEPP','admin@micepp.gov.ma','$2b$12$VrW/vZWeFtthV7pGPasAQ.JZ4Cf8MBx5gg3sW/X67Yt5.1iE4mkim',1,1,1,'2026-08-20 19:37:55','2026-08-20 19:37:55');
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
-- Dumping events for database 'pp_admin_db'
--

--
-- Dumping routines for database 'pp_admin_db'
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
