<?php

namespace GraceSoft\Facade;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class FacadeServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/facade.php', 'facade');
    }

    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'gs');
        // <x-gs::button>, <x-gs::field>, … (anonymous components in resources/views/components)
        Blade::anonymousComponentPath(__DIR__.'/../resources/views/components', 'gs');

        // <html lang="en" @facadeHtmlAttributes> → stage, feedback URL, register, density
        // Per page: @facadeHtmlAttributes(['register' => 'editorial'])
        Blade::directive('facadeHtmlAttributes', fn ($options) => '<?php echo \\GraceSoft\\Facade\\Html::attributes('.$options.'); ?>');

        $this->publishes([__DIR__.'/../config/facade.php' => config_path('facade.php')], 'facade-config');
        $this->publishes([__DIR__.'/../resources/views' => resource_path('views/vendor/gs')], 'facade-views');
    }

    /** The shipped theme-init script and its CSP hash (synced from @gracesoft-dev/facade). */
    public static function themeInit(): array
    {
        static $data;

        return $data ??= json_decode(file_get_contents(__DIR__.'/../resources/generated/theme-init.json'), true);
    }

    /** The 3-state theme toggle markup (synced from @gracesoft-dev/facade/server). */
    public static function themeToggle(): string
    {
        static $html;

        return $html ??= trim(file_get_contents(__DIR__.'/../resources/generated/theme-toggle.html'));
    }
}
