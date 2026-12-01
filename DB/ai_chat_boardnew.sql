-- phpMyAdmin SQL Dump
-- version 5.0.4
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 01, 2026 at 01:06 PM
-- Server version: 10.4.16-MariaDB
-- PHP Version: 7.4.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ai_chat_board`
--

-- --------------------------------------------------------

--
-- Table structure for table `app_settings`
--

CREATE TABLE `app_settings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `app_settings`
--

INSERT INTO `app_settings` (`id`, `key`, `value`, `created_at`, `updated_at`) VALUES
(1, 'cloudflare_account_id', 'c641a6b77f492373da38d7459750d59d', '2026-12-01 05:33:04', '2026-12-01 05:33:04'),
(2, 'cloudflare_api_token', 'eyJpdiI6ImswVGxCUWRjQ0RiRHNMbmdKeG1XZEE9PSIsInZhbHVlIjoidC9WTDc3dzRhL2V2KzVjWCtyb1Bpc3ZoeCtHTTRnNkhaQ2xxVlAxaEQ3YjJaMG1YakZHOEZyeHlweUNreU5XdGZ5UmFHV3RmeXIwN2tkUldEQ1Y4NFE9PSIsIm1hYyI6IjZhMjFhZTE4YTJlOGE0ZDdlNGNkZWExNzcwNDc2MDc0Y2EwMTRkMTliYTJjYjAwM2E3ZmJiZWJiZGQ1MTg3YTciLCJ0YWciOiIifQ==', '2026-12-01 05:33:04', '2026-12-01 05:33:04');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `conversations`
--

CREATE TABLE `conversations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'New Chat',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `conversations`
--

INSERT INTO `conversations` (`id`, `user_id`, `project_id`, `title`, `created_at`, `updated_at`) VALUES
(1, 4, NULL, 'Image: gfhhj', '2026-11-27 02:10:49', '2026-11-27 02:11:02'),
(3, 4, NULL, 'Image gallery', '2026-12-01 05:35:28', '2026-12-01 05:57:26'),
(8, 4, NULL, 'Image: remove small baby\'s in this image', '2026-12-01 05:55:40', '2026-12-01 05:57:01'),
(9, 4, NULL, 'Peaceful sunrise over mountains with a steaming co', '2026-12-01 05:58:48', '2026-12-01 05:58:51'),
(10, 4, NULL, 'which best place w=visit in mussoori?', '2026-12-01 05:59:11', '2026-12-01 06:05:29');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED NOT NULL,
  `role` enum('user','assistant') COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'text',
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attachment_path` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attachment_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attachment_mime` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `conversation_id`, `role`, `content`, `content_type`, `image_url`, `attachment_path`, `attachment_url`, `attachment_mime`, `created_at`, `updated_at`) VALUES
(1, 1, 'user', 'gfhhj', 'text', NULL, NULL, NULL, NULL, '2026-11-27 02:10:53', '2026-11-27 02:10:53'),
(2, 1, 'user', 'ghjhkhjk', 'text', NULL, NULL, NULL, NULL, '2026-11-27 02:11:02', '2026-11-27 02:11:02'),
(4, 3, 'user', 'Anime-style reaction illustration with expressive face and heart eyes, clean cel shading, sticker-like composition, vibrant colors.', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:35:28', '2026-12-01 05:35:28'),
(5, 3, 'assistant', 'Generated image', 'image', 'http://localhost:8000/storage/chat-images/31642f6a-9729-402b-91e1-8bce874fc9dc.jpg', NULL, NULL, NULL, '2026-12-01 05:35:33', '2026-12-01 05:35:33'),
(8, 8, 'user', 'remove small baby\'s in this image', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:57:01', '2026-12-01 05:57:01'),
(9, 8, 'assistant', 'Generated image', 'image', 'http://localhost:8000/storage/chat-images/8ad32ec4-1f40-4978-8868-34a2f466a401.jpg', NULL, NULL, NULL, '2026-12-01 05:57:05', '2026-12-01 05:57:05'),
(10, 3, 'user', 'Peaceful sunrise over mountains with a steaming coffee cup in the foreground, warm golden light, cozy aesthetic.', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:57:22', '2026-12-01 05:57:22'),
(11, 3, 'assistant', 'Generated image', 'image', 'http://localhost:8000/storage/chat-images/35c143b5-eabd-47f4-8279-2ca80e46256d.jpg', NULL, NULL, NULL, '2026-12-01 05:57:26', '2026-12-01 05:57:26'),
(12, 9, 'user', 'Peaceful sunrise over mountains with a steaming coffee cup in the foreground, warm golden light, cozy aesthetic.', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:58:51', '2026-12-01 05:58:51'),
(13, 9, 'assistant', '{\n  \"action\": \"dalle.text2im\",\n  \"action_input\": \"{ \\\"prompt\\\": \\\"A peaceful, serene sunrise over a majestic mountain range. In the immediate foreground, resting on a rustic wooden ledge or balcony railing, is a steaming ceramic coffee mug. The early morning light is warm, golden, and soft, casting long shadows and creating a cozy, tranquil atmosphere. Cinematic lighting, high detail, photorealistic, peaceful morning vibes.\\\" }\",\n  \"thought\": \"I will generate an image based on your request, focusing on the peaceful atmosphere, the majestic mountain sunrise, and the cozy detail of the steaming coffee cup in the foreground.\"\n}', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:59:00', '2026-12-01 05:59:00'),
(14, 10, 'user', 'which best place w=visit in mussoori?', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:59:47', '2026-12-01 05:59:47'),
(15, 10, 'assistant', 'Mussoorie, often called the \"Queen of the Hills,\" offers a mix of scenic viewpoints, colonial charm, and lively marketplaces. Depending on what you enjoy, here are the best places to visit, categorized by the type of experience:\n\n### 1. For the Best Views & Sunset\n*   **Gun Hill Point:** This is the second-highest peak in Mussoorie. You can reach it via a thrilling **ropeway ride** (cable car). It offers a panoramic view of the Himalayan ranges and the entire town of Mussoorie.\n*   **Lal Tibba Scenic Point:** This is the highest point in Mussoorie. There is a telescope installed here, through which you can get a closer look at the snow-capped peaks like Badrinath and Kedarnath.\n\n### 2. For Nature & Relaxation\n*   **Kempty Falls:** The most famous waterfall in Mussoorie. It is a very popular tourist spot where you can bathe in the cool water. It gets quite crowded, so go early in the morning.\n*   **Company Garden:** A beautifully maintained garden with a wide variety of flowers, an artificial waterfall, and a small lake. It’s perfect for families and picnics.\n*   **Cloud’s End:** Located at the extreme end of the town, this is where the actual town of Mussoorie ends. It is surrounded by thick oak and deodar forests and offers a serene, peaceful atmosphere away from the crowds.\n\n### 3. For Walking & Local Vibe\n*   **The Mall Road:** The heart of Mussoorie. It is packed with shops, cafes, and restaurants. It’s the best place to go for an evening stroll, grab some hot momos, or shop for local handicrafts.\n*   **Camel’s Back Road:** Named because the rocks look like the hump of a camel, this is a 3-4 km stretch perfect for a long walk. It is peaceful and offers some of the most stunning sunset views.\n\n### 4. For Adventure & Hidden Gems\n*   **George Everest’s House (Park Estate):** This is the former home of Sir George Everest (the man after whom Mount Everest is named). It is located on a cliff and offers a 360-degree view of the Doon Valley and the Aglar River valley. It is an excellent spot for photography and paragliding activities.\n*   **Landour:** Just a few kilometers away from Mussoorie, Landour is a charming, quiet cantonment town. Visit **Char Dukan** for pancakes and waffles, and see the famous **Ivy Cottage** (where author Ruskin Bond lives). It is much quieter and more scenic than the main town.\n\n---\n\n### Suggested Itinerary Tips:\n*   **If you have only 1 Day:** Focus on **Mall Road, Gun Hill Point (ropeway), and Kempty Falls.**\n*   **If you have 2+ Days:** Spend your second day exploring the quieter **Landour area** and take a walk along **Camel\'s Back Road**.\n*   **Best Time to Visit:** Mid-March to mid-June (pleasant weather) or September to November (clear views). Avoid July-August due to heavy monsoon landslides.\n\n**My Personal Recommendation:** Do not miss **Landour**. It feels like stepping back in time and is significantly more beautiful and peaceful than the busy Mall Road area.', 'text', NULL, NULL, NULL, NULL, '2026-12-01 05:59:51', '2026-12-01 05:59:51'),
(16, 10, 'user', 'which time is best for visit Cloud’s End?', 'text', NULL, NULL, NULL, NULL, '2026-12-01 06:00:28', '2026-12-01 06:00:28'),
(17, 10, 'assistant', 'To get the best experience at **Cloud’s End**, timing is everything because it is located at the edge of the forest and away from the main town center.\n\nHere is the best time to visit:\n\n### 1. The Best Time of Day: Early Morning (8:00 AM – 11:00 AM)\n*   **Why:** Cloud’s End is famous for its misty, \"above the clouds\" feeling. If you go early in the morning, you are most likely to experience the dense fog and morning dew that gives the place its name. \n*   **The Vibe:** The sunlight filtering through the dense Deodar and Oak trees is magical at this time. It is also the quietest time, allowing you to hear the birds and the sound of the forest, which is the main attraction of this spot.\n\n### 2. The Best \"Golden Hour\": Late Afternoon (4:00 PM – 5:30 PM)\n*   **Why:** If you want to catch the sunset, this is the place to be. Because it is at the \"end\" of the mountain ridge, you get an unobstructed view of the sun dipping below the horizon, painting the Doon Valley in orange and gold.\n*   **Note:** Make sure you start heading back before it gets pitch dark, as the road leading to Cloud\'s End is isolated and not well-lit.\n\n### 3. The Best Season:\n*   **Post-Monsoon (September to November):** This is arguably the best time. The rains leave the forests incredibly lush, green, and vibrant. The air is crisp, and the sky is usually clear, offering the best visibility for the valley views.\n*   **Winter (December to February):** If you want to see snow or enjoy a very chilly, moody, and \"hilly\" atmosphere, winter is great. However, it will be very cold, so dress in heavy layers.\n*   **Avoid:** Mid-July to August. The trails can get very slippery, muddy, and prone to leeches due to heavy rains.\n\n---\n\n### Pro-Tips for visiting Cloud’s End:\n*   **Go by Taxi:** It is about 6-7 km from the Library Bus Stand. While you can walk if you are a trekker, the road is long and isolated. It is better to hire a cab to take you there.\n*   **Bring a Jacket:** Even if it feels warm in the main Mall Road area, Cloud’s End is at a higher elevation and is surrounded by dense forest, so it is **always 3-5 degrees colder** there.\n*   **Wear Comfortable Shoes:** You will likely want to walk the trails around the heritage building (which is now a hotel/resort). The ground is uneven and earthy, so avoid heels or flip-flops.\n*   **Safety:** Because it is a secluded area, try to visit when there is daylight. Avoid being there alone after sunset as the forest gets very dark quickly.\n\n**Summary:** If you want the \"classic\" Cloud\'s End experience—misty, ethereal, and peaceful—**head there around 9:00 AM on a clear, sunny morning.**', 'text', NULL, NULL, NULL, NULL, '2026-12-01 06:00:32', '2026-12-01 06:00:32'),
(18, 10, 'user', 'how many km of trekking in clou\'s end?', 'text', NULL, NULL, NULL, NULL, '2026-12-01 06:03:45', '2026-12-01 06:03:45'),
(19, 10, 'assistant', 'It is important to clarify that **Cloud’s End is not a formal \"trekking destination\"** with a single marked trail. Instead, it is a location you reach by vehicle, and then you explore the surrounding area on foot.\n\nHere is how the \"trekking\" at Cloud’s End works:\n\n### 1. The \"Distance\" depends on you\nBecause the area consists of the **Benog Wildlife Sanctuary** and the private forest estate surrounding the heritage hotel (Cloud\'s End Resort), the \"trek\" can be as short or as long as you want:\n\n*   **The Casual Walk (1–2 km):** Most tourists just walk from the entrance gate through the forest trails around the heritage building. This is a very easy, flat, and scenic walk through oak and deodar trees. \n*   **The Nature Trail/Forest Walk (3–5 km):** If you are interested in bird watching or nature photography, you can hike along the forest perimeter. There are dirt paths that wind through the woods, offering incredible views of the Aglar River valley.\n*   **The Benog Wildlife Sanctuary Trek (up to 7–8 km round trip):** Cloud’s End acts as a gateway to the Benog Wildlife Sanctuary. If you are an avid hiker, you can trek from the Cloud’s End area toward the **Benog Tibba** peak. This is a moderate trail that goes deeper into the forest.\n\n### 2. Is it difficult?\n*   **Difficulty:** Very Easy to Moderate. \n*   **Terrain:** Mostly dirt paths, soft forest floor (pine needles), and some rocky sections. It is not steep like a mountain climb, but it can be uneven.\n*   **Duration:** You can easily spend **1 to 3 hours** walking around the area.\n\n### 3. Important Things to Know Before You \"Trek\":\n*   **Private Property:** Much of the land at Cloud’s End is part of a private estate. You will likely see signs; please stick to the accessible paths to avoid trespassing.\n*   **No Clear Markers:** Unlike a professional trekking trail, there are **no clear signboards or markings** in the forest. It is very easy to lose your sense of direction if you go too deep into the woods. \n    *   *Recommendation:* Do not stray more than 1–2 km away from the main road unless you have a local guide or a GPS map.\n*   **The \"Hike\" is to get there:** Many people consider the walk from **Library Bazaar (Mall Road) to Cloud’s End** to be a trek. That is a walk of about **6–7 kilometers** on a paved road. It’s a beautiful walk, but be aware that you will be walking alongside occasional taxi traffic.\n\n### My Advice:\nIf you want a **\"trekking\" experience**, don\'t just stay at the Cloud\'s End building. Ask the locals or your hotel staff to point you toward the **Benog Wildlife Sanctuary trail** that starts near the Cloud\'s End area. That offers the best \"real\" trekking feel with proper forest canopy and wildlife sightings (like the Himalayan Monal or deer).\n\n**Safety Note:** Always finish your walk/trek at least an hour before sunset. The forest area gets extremely dark very quickly, and there is no cellular network in the deeper parts of the forest.', 'text', NULL, NULL, NULL, NULL, '2026-12-01 06:03:49', '2026-12-01 06:03:49'),
(20, 10, 'user', 'we can reach cloud\'s end by car?', 'text', NULL, NULL, NULL, NULL, '2026-12-01 06:05:29', '2026-12-01 06:05:29'),
(21, 10, 'assistant', '**Yes, you can reach Cloud’s End by car**, but there are a few important things you need to know about the road:\n\n### 1. The Road Conditions\n*   **The Approach:** The road leading to Cloud’s End branches off from the main Mussoorie-Hathipaon road. The drive takes you through a very scenic, quiet, and forested stretch.\n*   **Narrow Roads:** As you get closer to the end, the road becomes quite **narrow**. If you are visiting during the peak tourist season (May-June or long weekends), passing oncoming vehicles can be tricky.\n*   **Parking:** There is no massive \"public parking lot.\" You will usually park near the entrance gate of the Cloud’s End estate or along the roadside if it’s wide enough.\n\n### 2. Can you take your own car?\n*   **Yes, but:** If you are an experienced driver who is comfortable with narrow, winding hill roads, you will be fine. \n*   **If you are not used to hill driving:** It might be stressful, especially because the road has some blind turns and is occasionally narrow. If you are uncomfortable, it is often easier to hire a local taxi from the Library Bazaar or Mall Road. Local drivers are very familiar with the width of the road and the best spots to pull over.\n\n### 3. Taxi vs. Private Vehicle\n*   **Local Taxi:** Most tourists prefer hiring a local taxi from the Mall Road (Library side). The drivers usually wait for you while you explore the area and then drop you back. This is the **most convenient option** because you don\'t have to worry about navigating narrow roads or finding parking.\n*   **Private Car:** If you have your own car, you can definitely drive it all the way to the gates of the Cloud’s End resort. \n\n### Important Tips for Driving:\n*   **Timing:** Try to reach during daylight hours. The road to Cloud\'s End is heavily forested and very lonely. At night, it is pitch black, and there is no street lighting.\n*   **The \"End\" point:** Remember that Cloud’s End is literally the end of the motorable road. You cannot drive past the main estate; you have to park your car there and continue the rest of the way on foot.\n*   **Check with your Hotel:** If you are staying at a hotel in Mussoorie, ask the front desk about the current road condition. Occasionally, after heavy rains, some sections of the road may have minor debris or muddy patches, and they will give you the most accurate update.\n\n**Verdict:** Yes, your car can take you right to the entrance. It’s a beautiful, peaceful drive through the woods—just drive slowly and watch out for the narrow turns!', 'text', NULL, NULL, NULL, NULL, '2026-12-01 06:05:32', '2026-12-01 06:05:32');

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_27_070519_create_personal_access_tokens_table', 1),
(5, '2026_11_27_070525_create_conversations_table', 1),
(6, '2026_11_27_070526_create_messages_table', 1),
(7, '2026_11_27_072000_add_billing_fields_to_users_table', 2),
(8, '2026_11_27_072042_add_billing_fields_to_users_table', 2),
(9, '2026_11_27_080000_add_image_fields_to_messages_table', 3),
(10, '2026_11_27_090000_add_attachment_fields_to_messages_table', 4),
(11, '2026_11_27_100000_add_is_admin_to_users_table', 5),
(12, '2026_11_27_100001_create_app_settings_table', 5),
(13, '2026_11_27_130000_add_is_active_to_users_table', 5),
(14, '2026_11_30_100000_create_subscription_invoices_table', 5),
(15, '2026_12_01_100000_create_projects_table', 5),
(16, '2026_12_01_110000_add_project_id_to_conversations_table', 5),
(17, '2026_12_01_120000_create_subscription_plans_table', 5);

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\User', 1, 'auth-token', '407d87ceb405a31c960ee6283d8935db6d6a0cee6e85fa6405349f594da01a26', '[\"*\"]', NULL, NULL, '2026-11-27 01:39:05', '2026-11-27 01:39:05'),
(5, 'App\\Models\\User', 4, 'auth-token', '2dd68fa350f9c07b0de68e5f822dce288df16520845e1781ff62b6eafa07b870', '[\"*\"]', '2026-12-01 06:07:24', NULL, '2026-12-01 05:07:25', '2026-12-01 06:07:24');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

CREATE TABLE `projects` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subscription_invoices`
--

CREATE TABLE `subscription_invoices` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `invoice_number` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `plan_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount_inr` int(10) UNSIGNED NOT NULL,
  `currency` varchar(8) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'INR',
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'paid',
  `paid_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subscription_plans`
--

CREATE TABLE `subscription_plans` (
  `id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `base_price_inr` int(10) UNSIGNED NOT NULL,
  `billing_period` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'month',
  `prompts_included` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `chat_prompt_limit` int(10) UNSIGNED DEFAULT NULL,
  `allows_image` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `subscription_plans`
--

INSERT INTO `subscription_plans` (`id`, `name`, `description`, `base_price_inr`, `billing_period`, `prompts_included`, `chat_prompt_limit`, `allows_image`, `is_active`, `sort_order`, `created_at`, `updated_at`) VALUES
('gemini_pro', 'Pro', 'Advanced models with extended context for power users.', 4199, 'month', 'Unlimited chat, images + priority models', NULL, 1, 1, 1, '2026-12-01 05:01:37', '2026-12-01 05:01:37'),
('gemini_starter', 'Starter', 'Paid chat access with a monthly prompt allowance. No image generation.', 1699, 'month', 'Chat only — limited prompts/month (no images)', 100, 0, 1, 0, '2026-12-01 05:01:37', '2026-12-01 05:01:37'),
('gemini_team', 'Team', 'Same unlimited chat and images as Pro, priced for teams (multi-seat workspace coming soon).', 8399, 'month', 'Unlimited chat + images (team seats & sharing — roadmap)', NULL, 1, 1, 2, '2026-12-01 05:01:37', '2026-12-01 05:01:37');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_subscribed` tinyint(1) NOT NULL DEFAULT 0,
  `subscribed_plan` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subscribed_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `is_admin`, `is_active`, `is_subscribed`, `subscribed_plan`, `subscribed_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Test User', 'test@example.com', NULL, '$2y$12$yFSOzNzS///O17hsjfL3ae1zKYmU6bLVJLjRM90QSFWnRnq8dPc7G', 0, 1, 0, NULL, NULL, NULL, '2026-11-27 01:39:05', '2026-11-27 01:39:05'),
(2, 'Demo Free User', 'demo@aichat.local', NULL, '$2y$12$A6zGWVsvK6ZTJ5tXHOdib.aD.AbljDQt0m.W.XGrDyAg4zoCxmZu6', 0, 1, 0, NULL, NULL, NULL, '2026-11-27 02:07:34', '2026-11-27 02:07:34'),
(3, 'Demo Starter', 'starter@aichat.local', NULL, '$2y$12$JOUBo1HYidl3nrm.lXDq2OAk3g2J2igKeqlh1p3SbL5BFqTZqizUC', 0, 1, 1, 'gemini_starter', '2026-11-27 02:07:34', NULL, '2026-11-27 02:07:34', '2026-11-27 02:07:34'),
(4, 'Demo Pro', 'pro@aichat.local', NULL, '$2y$12$qdmlWq2azHCJbkuTq3.FOuotUYbqA55T5KKWAKPEY.Y6OojK.F1AS', 0, 1, 1, 'gemini_pro', '2026-11-27 02:07:34', NULL, '2026-11-27 02:07:34', '2026-11-27 02:07:34');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `app_settings`
--
ALTER TABLE `app_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `app_settings_key_unique` (`key`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `conversations`
--
ALTER TABLE `conversations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `conversations_user_id_foreign` (`user_id`),
  ADD KEY `conversations_project_id_foreign` (`project_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `messages_conversation_id_foreign` (`conversation_id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Indexes for table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `projects_user_id_foreign` (`user_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `subscription_invoices`
--
ALTER TABLE `subscription_invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `subscription_invoices_invoice_number_unique` (`invoice_number`),
  ADD KEY `subscription_invoices_user_id_paid_at_index` (`user_id`,`paid_at`);

--
-- Indexes for table `subscription_plans`
--
ALTER TABLE `subscription_plans`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `app_settings`
--
ALTER TABLE `app_settings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `conversations`
--
ALTER TABLE `conversations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `subscription_invoices`
--
ALTER TABLE `subscription_invoices`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `conversations`
--
ALTER TABLE `conversations`
  ADD CONSTRAINT `conversations_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `conversations_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_conversation_id_foreign` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `projects`
--
ALTER TABLE `projects`
  ADD CONSTRAINT `projects_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `subscription_invoices`
--
ALTER TABLE `subscription_invoices`
  ADD CONSTRAINT `subscription_invoices_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
