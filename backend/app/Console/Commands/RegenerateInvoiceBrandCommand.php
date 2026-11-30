<?php

namespace App\Console\Commands;

use App\Support\InvoiceBrandImageGenerator;
use Illuminate\Console\Command;

class RegenerateInvoiceBrandCommand extends Command
{
    protected $signature = 'invoice:regenerate-brand';

    protected $description = 'Re-render invoice brand lockup PNG from SVG sources';

    public function handle(): int
    {
        InvoiceBrandImageGenerator::syncRasterAssets();

        $path = InvoiceBrandImageGenerator::defaultPath();
        if (! is_file($path)) {
            $this->error('Could not generate invoice-brand-lockup.png');

            return self::FAILURE;
        }

        $this->info('Invoice brand assets updated.');
        $this->line('  Icon: '.InvoiceBrandImageGenerator::iconPngPath());
        $this->line('  Lockup: '.$path);

        return self::SUCCESS;
    }
}