<?php

return [

    'free_prompt_limit' => (int) env('FREE_PROMPT_LIMIT', 3),

    'markup_percent' => (int) env('BILLING_MARKUP_PERCENT', 20),

    'currency' => 'INR',

    'invoice' => [
        /** Absolute path, or path relative to the backend base directory. PNG/SVG/JPG supported. */
        'logo_path' => env('BILLING_INVOICE_LOGO'),
        'company_name' => env('BILLING_COMPANY_NAME', env('APP_NAME', 'Jakzen AI')),
        'address_lines' => array_values(array_filter(array_map(
            'trim',
            explode('|', (string) env('BILLING_COMPANY_ADDRESS', 'India'))
        ))),
        'gstin' => env('BILLING_GSTIN'),
        'pan' => env('BILLING_PAN'),
        'support_email' => env('BILLING_SUPPORT_EMAIL', env('MAIL_FROM_ADDRESS')),
        'website' => env('BILLING_COMPANY_WEBSITE'),
    ],

    'plans' => [
        [
            'id' => 'gemini_starter',
            'name' => 'Starter',
            'description' => 'Paid chat access with a monthly prompt allowance. No image generation.',
            'base_price_inr' => 1699,
            'billing_period' => 'month',
            'prompts_included' => 'Chat only — limited prompts/month (no images)',
            'chat_prompt_limit' => (int) env('STARTER_CHAT_LIMIT', 100),
            'allows_image' => false,
        ],
        [
            'id' => 'gemini_pro',
            'name' => 'Pro',
            'description' => 'Advanced models with extended context for power users.',
            'base_price_inr' => 4199,
            'billing_period' => 'month',
            'prompts_included' => 'Unlimited chat, images + priority models',
            'chat_prompt_limit' => null,
            'allows_image' => true,
        ],
        [
            'id' => 'gemini_team',
            'name' => 'Team',
            'description' => 'Same unlimited chat and images as Pro, priced for teams (multi-seat workspace coming soon).',
            'base_price_inr' => 8399,
            'billing_period' => 'month',
            'prompts_included' => 'Unlimited chat + images (team seats & sharing — roadmap)',
            'chat_prompt_limit' => null,
            'allows_image' => true,
        ],
    ],

];