<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubscriptionPlan extends Model
{
    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'name',
        'description',
        'base_price_inr',
        'billing_period',
        'prompts_included',
        'chat_prompt_limit',
        'allows_image',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'base_price_inr' => 'integer',
            'chat_prompt_limit' => 'integer',
            'allows_image' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toPlanArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'base_price_inr' => $this->base_price_inr,
            'billing_period' => $this->billing_period,
            'prompts_included' => $this->prompts_included,
            'chat_prompt_limit' => $this->chat_prompt_limit,
            'allows_image' => $this->allows_image,
            'is_active' => $this->is_active,
            'sort_order' => $this->sort_order,
        ];
    }
}