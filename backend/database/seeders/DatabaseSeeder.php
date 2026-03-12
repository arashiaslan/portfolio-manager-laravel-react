<?php

namespace Database\Seeders;

use App\Models\Experience;
use App\Models\Message;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Setting;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // -----------------------------------------------------------------------
        // Admin User
        // -----------------------------------------------------------------------
        $admin = User::updateOrCreate(
            ["email" => "admin@portfolio.test"],
            [
                "name" => "Admin",
                "password" => Hash::make("password"),
            ],
        );

        // -----------------------------------------------------------------------
        // Profile
        // -----------------------------------------------------------------------
        Profile::updateOrCreate(
            ["user_id" => $admin->id],
            [
                "full_name" => "Alex Johnson",
                "title" => "Full Stack Developer",
                "bio" =>
                    "I'm a passionate full-stack developer with over 5 years of experience building web applications. I specialize in creating elegant, efficient, and scalable solutions using modern technologies. When I'm not coding, I enjoy contributing to open-source projects and sharing knowledge with the developer community.",
                "short_description" =>
                    "Building digital experiences that matter — one line of code at a time.",
                "email" => "alex@example.com",
                "phone" => "+1 (555) 123-4567",
                "location" => "San Francisco, CA",
                "github_url" => "https://github.com/alexjohnson",
                "linkedin_url" => "https://linkedin.com/in/alexjohnson",
                "twitter_url" => "https://twitter.com/alexjohnson",
                "website_url" => "https://alexjohnson.dev",
            ],
        );

        // -----------------------------------------------------------------------
        // Projects
        // -----------------------------------------------------------------------
        $projects = [
            [
                "title" => "E-Commerce Platform",
                "description" =>
                    "A full-featured e-commerce platform with real-time inventory management, payment processing, and analytics dashboard.",
                "long_description" =>
                    "This comprehensive e-commerce solution was built to handle high traffic loads while maintaining excellent performance. The platform features a React-based storefront with server-side rendering for SEO, a Laravel API backend, real-time order tracking via WebSockets, Stripe payment integration, and a powerful admin dashboard with sales analytics. The system handles over 10,000 daily transactions with 99.9% uptime.",
                "tech_stack" => [
                    "React",
                    "TypeScript",
                    "Laravel",
                    "MySQL",
                    "Redis",
                    "Stripe",
                    "Docker",
                ],
                "category" => "Web App",
                "demo_url" => "https://demo.ecommerce.example.com",
                "github_url" =>
                    "https://github.com/alexjohnson/ecommerce-platform",
                "is_featured" => true,
                "status" => "published",
                "sort_order" => 1,
            ],
            [
                "title" => "Project Management Tool",
                "description" =>
                    "A collaborative project management application with Kanban boards, time tracking, and team collaboration features.",
                "long_description" =>
                    "Built as an alternative to expensive project management tools, this application provides teams with everything they need to stay organized. Features include drag-and-drop Kanban boards, Gantt chart views, time tracking, file sharing, real-time notifications, and detailed reporting. The backend uses Laravel with queued jobs for notifications and a React frontend with optimistic UI updates for a snappy user experience.",
                "tech_stack" => [
                    "Vue.js",
                    "Laravel",
                    "PostgreSQL",
                    "WebSockets",
                    "Tailwind CSS",
                ],
                "category" => "SaaS",
                "demo_url" => "https://demo.pm-tool.example.com",
                "github_url" =>
                    "https://github.com/alexjohnson/project-manager",
                "is_featured" => true,
                "status" => "published",
                "sort_order" => 2,
            ],
            [
                "title" => "AI Content Generator",
                "description" =>
                    "An AI-powered content generation tool that helps marketers create blog posts, social media content, and ad copy.",
                "long_description" =>
                    "Leveraging the power of large language models, this tool streamlines content creation for marketing teams. Users can generate blog posts, social media captions, email newsletters, and ad copy by providing simple prompts and brand guidelines. The app integrates with OpenAI's API, features a custom fine-tuning pipeline, and includes a WYSIWYG editor with AI-assisted editing suggestions. Built with Next.js for optimal performance and SEO.",
                "tech_stack" => [
                    "Next.js",
                    "Python",
                    "FastAPI",
                    "OpenAI",
                    "PostgreSQL",
                    "Tailwind CSS",
                ],
                "category" => "AI / ML",
                "demo_url" => "https://demo.ai-content.example.com",
                "github_url" =>
                    "https://github.com/alexjohnson/ai-content-generator",
                "is_featured" => true,
                "status" => "published",
                "sort_order" => 3,
            ],
            [
                "title" => "Real-Time Chat Application",
                "description" =>
                    "A scalable real-time chat app with end-to-end encryption, file sharing, and video calling capabilities.",
                "long_description" =>
                    "Designed for teams that need secure, real-time communication, this chat application supports direct messages, group channels, file attachments, code snippets with syntax highlighting, and integrated video calls. End-to-end encryption ensures privacy, while the WebSocket-based architecture keeps messages instantaneous. The mobile-responsive design works seamlessly across all devices.",
                "tech_stack" => [
                    "React",
                    "Node.js",
                    "Socket.io",
                    "MongoDB",
                    "WebRTC",
                    "AWS S3",
                ],
                "category" => "Web App",
                "demo_url" => "https://demo.chat.example.com",
                "github_url" => "https://github.com/alexjohnson/realtime-chat",
                "is_featured" => false,
                "status" => "published",
                "sort_order" => 4,
            ],
            [
                "title" => "Personal Finance Tracker",
                "description" =>
                    "A mobile-first personal finance app for tracking expenses, setting budgets, and visualizing spending patterns.",
                "long_description" =>
                    "Take control of your finances with this intuitive personal finance tracker. The app automatically categorizes transactions imported from bank accounts via Plaid API, visualizes spending with beautiful charts, sets budget alerts, and generates monthly financial reports. A machine learning model predicts future expenses based on historical patterns, helping users plan ahead.",
                "tech_stack" => [
                    "React Native",
                    "Expo",
                    "Node.js",
                    "MongoDB",
                    "Plaid API",
                    "Chart.js",
                ],
                "category" => "Mobile",
                "demo_url" => null,
                "github_url" =>
                    "https://github.com/alexjohnson/finance-tracker",
                "is_featured" => false,
                "status" => "published",
                "sort_order" => 5,
            ],
            [
                "title" => "DevOps Dashboard",
                "description" =>
                    "A unified DevOps monitoring dashboard aggregating metrics from multiple cloud providers and CI/CD pipelines.",
                "long_description" =>
                    "This internal tooling project was born out of the need to monitor multiple microservices across AWS, GCP, and Azure from a single interface. The dashboard aggregates deployment statuses, infrastructure metrics, error rates, and on-call schedules. It integrates with GitHub Actions, Jenkins, Datadog, PagerDuty, and Slack for a complete DevOps operations view.",
                "tech_stack" => [
                    "React",
                    "Go",
                    "Prometheus",
                    "Grafana",
                    "Docker",
                    "Kubernetes",
                    "Terraform",
                ],
                "category" => "DevOps",
                "demo_url" => null,
                "github_url" =>
                    "https://github.com/alexjohnson/devops-dashboard",
                "is_featured" => false,
                "status" => "published",
                "sort_order" => 6,
            ],
        ];

        foreach ($projects as $projectData) {
            Project::updateOrCreate(
                ["title" => $projectData["title"]],
                $projectData,
            );
        }

        // -----------------------------------------------------------------------
        // Skills
        // -----------------------------------------------------------------------
        $skills = [
            // Frontend
            [
                "name" => "React",
                "category" => "frontend",
                "proficiency" => 92,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
                "color" => "#61DAFB",
                "sort_order" => 1,
            ],
            [
                "name" => "TypeScript",
                "category" => "frontend",
                "proficiency" => 88,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
                "color" => "#3178C6",
                "sort_order" => 2,
            ],
            [
                "name" => "Next.js",
                "category" => "frontend",
                "proficiency" => 85,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
                "color" => "#000000",
                "sort_order" => 3,
            ],
            [
                "name" => "Vue.js",
                "category" => "frontend",
                "proficiency" => 80,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg",
                "color" => "#42B883",
                "sort_order" => 4,
            ],
            [
                "name" => "Tailwind CSS",
                "category" => "frontend",
                "proficiency" => 90,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
                "color" => "#06B6D4",
                "sort_order" => 5,
            ],
            [
                "name" => "JavaScript",
                "category" => "frontend",
                "proficiency" => 95,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
                "color" => "#F7DF1E",
                "sort_order" => 6,
            ],

            // Backend
            [
                "name" => "Laravel",
                "category" => "backend",
                "proficiency" => 93,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/laravel/laravel-original.svg",
                "color" => "#FF2D20",
                "sort_order" => 1,
            ],
            [
                "name" => "PHP",
                "category" => "backend",
                "proficiency" => 90,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg",
                "color" => "#777BB4",
                "sort_order" => 2,
            ],
            [
                "name" => "Node.js",
                "category" => "backend",
                "proficiency" => 82,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
                "color" => "#339933",
                "sort_order" => 3,
            ],
            [
                "name" => "Python",
                "category" => "backend",
                "proficiency" => 75,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
                "color" => "#3776AB",
                "sort_order" => 4,
            ],
            [
                "name" => "Go",
                "category" => "backend",
                "proficiency" => 60,
                "level" => "intermediate",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original.svg",
                "color" => "#00ADD8",
                "sort_order" => 5,
            ],

            // Database
            [
                "name" => "MySQL",
                "category" => "database",
                "proficiency" => 88,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
                "color" => "#4479A1",
                "sort_order" => 1,
            ],
            [
                "name" => "PostgreSQL",
                "category" => "database",
                "proficiency" => 85,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
                "color" => "#4169E1",
                "sort_order" => 2,
            ],
            [
                "name" => "MongoDB",
                "category" => "database",
                "proficiency" => 78,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
                "color" => "#47A248",
                "sort_order" => 3,
            ],
            [
                "name" => "Redis",
                "category" => "database",
                "proficiency" => 72,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg",
                "color" => "#DC382D",
                "sort_order" => 4,
            ],

            // DevOps
            [
                "name" => "Docker",
                "category" => "devops",
                "proficiency" => 83,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg",
                "color" => "#2496ED",
                "sort_order" => 1,
            ],
            [
                "name" => "Kubernetes",
                "category" => "devops",
                "proficiency" => 65,
                "level" => "intermediate",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-original.svg",
                "color" => "#326CE5",
                "sort_order" => 2,
            ],
            [
                "name" => "AWS",
                "category" => "devops",
                "proficiency" => 75,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
                "color" => "#FF9900",
                "sort_order" => 3,
            ],
            [
                "name" => "GitHub Actions",
                "category" => "devops",
                "proficiency" => 80,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
                "color" => "#2088FF",
                "sort_order" => 4,
            ],

            // Tools
            [
                "name" => "Git",
                "category" => "tools",
                "proficiency" => 92,
                "level" => "expert",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
                "color" => "#F05032",
                "sort_order" => 1,
            ],
            [
                "name" => "Linux",
                "category" => "tools",
                "proficiency" => 80,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linux/linux-original.svg",
                "color" => "#FCC624",
                "sort_order" => 2,
            ],
            [
                "name" => "Figma",
                "category" => "design",
                "proficiency" => 70,
                "level" => "advanced",
                "icon_url" =>
                    "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg",
                "color" => "#F24E1E",
                "sort_order" => 1,
            ],
        ];

        foreach ($skills as $skillData) {
            Skill::updateOrCreate(
                ["name" => $skillData["name"]],
                array_merge($skillData, [
                    "is_visible" => true,
                    "icon_type" => "url",
                ]),
            );
        }

        // -----------------------------------------------------------------------
        // Experiences
        // -----------------------------------------------------------------------
        $experiences = [
            // Work
            [
                "title" => "Senior Full Stack Developer",
                "organization" => "TechCorp Solutions",
                "location" => "San Francisco, CA",
                "start_date" => "2022-01-01",
                "end_date" => null,
                "is_current" => true,
                "description" =>
                    "Lead development of the company's flagship SaaS platform serving 50,000+ users. Architected and implemented microservices migration from a monolithic Laravel app, improving deployment frequency by 300% and reducing downtime by 85%. Mentored a team of 4 junior developers, introduced code review practices, and established engineering standards that improved code quality scores by 40%.",
                "type" => "work",
                "organization_url" => "https://techcorp.example.com",
                "sort_order" => 1,
            ],
            [
                "title" => "Full Stack Developer",
                "organization" => "Digital Agency Pro",
                "location" => "Remote",
                "start_date" => "2020-03-01",
                "end_date" => "2021-12-31",
                "is_current" => false,
                "description" =>
                    "Delivered 20+ client projects ranging from e-commerce stores to custom CRMs. Built reusable component libraries with React and Vue.js that cut development time by 35%. Worked closely with designers to implement pixel-perfect, accessible UIs. Introduced automated testing which increased test coverage from 20% to 75%.",
                "type" => "work",
                "organization_url" => "https://digitalagencypro.example.com",
                "sort_order" => 2,
            ],
            [
                "title" => "Junior Web Developer",
                "organization" => "StartupHub",
                "location" => "New York, NY",
                "start_date" => "2018-06-01",
                "end_date" => "2020-02-28",
                "is_current" => false,
                "description" =>
                    "Started my professional journey building responsive web applications with PHP and JavaScript. Developed RESTful APIs consumed by mobile apps, integrated third-party services like payment gateways and social login, and optimized database queries that reduced page load times by 60%.",
                "type" => "work",
                "organization_url" => "https://startuphub.example.com",
                "sort_order" => 3,
            ],

            // Education
            [
                "title" => "B.Sc. Computer Science",
                "organization" => "State University of Technology",
                "location" => "Austin, TX",
                "start_date" => "2014-09-01",
                "end_date" => "2018-05-31",
                "is_current" => false,
                "description" =>
                    "Graduated with honors (GPA: 3.8/4.0). Specialized in Software Engineering and Distributed Systems. Senior thesis: \"Optimizing Query Performance in Distributed SQL Databases\". Active member of the ACM student chapter and hackathon organizer.",
                "type" => "education",
                "organization_url" => "https://sut.example.edu",
                "sort_order" => 1,
            ],
            [
                "title" => "AWS Certified Solutions Architect",
                "organization" => "Amazon Web Services",
                "location" => "Online",
                "start_date" => "2021-07-01",
                "end_date" => "2021-07-31",
                "is_current" => false,
                "description" =>
                    "Earned the AWS Certified Solutions Architect – Associate certification, demonstrating proficiency in designing distributed systems on AWS, including compute, storage, networking, and database services.",
                "type" => "education",
                "organization_url" => "https://aws.amazon.com/certification/",
                "sort_order" => 2,
            ],
        ];

        foreach ($experiences as $expData) {
            Experience::updateOrCreate(
                [
                    "title" => $expData["title"],
                    "organization" => $expData["organization"],
                ],
                $expData,
            );
        }

        // -----------------------------------------------------------------------
        // Sample Messages
        // -----------------------------------------------------------------------
        $messages = [
            [
                "name" => "Sarah Mitchell",
                "email" => "sarah.mitchell@example.com",
                "subject" => "Collaboration Opportunity",
                "body" =>
                    "Hi Alex! I came across your portfolio and was really impressed by your e-commerce project. I'm building a similar platform for my startup and would love to discuss a potential collaboration. Could we schedule a 30-minute call this week?",
                "is_read" => false,
                "ip_address" => "192.168.1.100",
            ],
            [
                "name" => "James Liu",
                "email" => "james.liu@techventures.com",
                "subject" => "Job Opportunity at TechVentures",
                "body" =>
                    "Hello! I'm a recruiter at TechVentures and we have an exciting Senior Full Stack Developer position that perfectly matches your skill set. The role offers remote work, competitive salary, and equity. Would you be open to a quick chat?",
                "is_read" => true,
                "read_at" => now()->subDays(2),
                "ip_address" => "10.0.0.55",
            ],
            [
                "name" => "Maria Santos",
                "email" => "maria@designstudio.io",
                "subject" => "Freelance Project Inquiry",
                "body" =>
                    "Hey Alex, I run a design studio and we frequently need a reliable developer to bring our designs to life. Your work looks outstanding — especially your attention to UI details. Do you take on freelance projects? We have several coming up in Q1.",
                "is_read" => false,
                "ip_address" => "172.16.0.22",
            ],
            [
                "name" => "David Park",
                "email" => "david.park@student.edu",
                "subject" => "Question about your AI Content Generator",
                "body" =>
                    "Hi! I'm a CS student and your AI Content Generator project really inspired me. I'm working on a similar project for my thesis and was hoping you could point me in the right direction regarding the fine-tuning pipeline you mentioned. Any advice would be greatly appreciated!",
                "is_read" => true,
                "read_at" => now()->subDays(5),
                "ip_address" => "192.168.0.75",
            ],
            [
                "name" => "Emma Thompson",
                "email" => "emma@openproject.org",
                "subject" => "Open Source Contribution",
                "body" =>
                    "Hello Alex! I maintain an open-source project management tool and noticed your impressive PM tool project. We're looking for contributors who can help with the React frontend. Would you be interested in contributing? We're a welcoming community!",
                "is_read" => false,
                "ip_address" => "10.10.0.33",
            ],
        ];

        foreach ($messages as $messageData) {
            Message::create($messageData);
        }

        // -----------------------------------------------------------------------
        // Settings
        // -----------------------------------------------------------------------
        $settings = [
            "meta_title" => "Alex Johnson — Full Stack Developer",
            "meta_description" =>
                "Full Stack Developer specializing in React, Laravel, and cloud architecture. Building digital experiences that matter.",
            "meta_keywords" =>
                "full stack developer, react, laravel, php, javascript, typescript, web developer, portfolio",
            "site_name" => "Alex Johnson Portfolio",
            "site_tagline" => "Building Digital Experiences That Matter",
            "contact_email" => "alex@example.com",
            "copyright_text" => "© 2025 Alex Johnson. All rights reserved.",
            "color_theme" => "indigo",
            "dark_mode_default" => "0",
            "maintenance_mode" => "0",
            "google_analytics_id" => "",
            "google_tag_manager" => "",
            "og_image" => "",
        ];

        foreach ($settings as $key => $value) {
            Setting::set($key, $value);
        }

        $this->command->info("✅  Database seeded successfully!");
        $this->command->line("");
        $this->command->line("  Admin credentials:");
        $this->command->line("  Email:    admin@portfolio.test");
        $this->command->line("  Password: password");
        $this->command->line("");
    }
}
