<?php

namespace GraceSoft\Facade\Tests;

use GraceSoft\Facade\FacadeServiceProvider;
use GraceSoft\Facade\Stage;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\MessageBag;
use Illuminate\Support\ViewErrorBag;
use Orchestra\Testbench\TestCase;

class ComponentsTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [FacadeServiceProvider::class];
    }

    private function render(string $blade, array $data = []): string
    {
        // Normalise Blade's incidental whitespace so assertions read like the CSS-layer markup.
        $html = Blade::render($blade, $data);
        $html = preg_replace('/>\s+</', '><', $html);
        $html = preg_replace('/\s+/', ' ', $html);

        return trim(preg_replace('/\s+>/', '>', $html));
    }

    public function test_button_variants_and_link(): void
    {
        $this->assertSame(
            '<button type="button" class="gs-btn gs-btn--primary gs-btn--lg gs-btn--block w-full">Save</button>',
            $this->render('<x-gs::button variant="primary" size="lg" block class="w-full">Save</x-gs::button>'),
        );
        $this->assertSame(
            '<a href="/new" class="gs-btn gs-btn--ghost">New</a>',
            $this->render('<x-gs::button variant="ghost" href="/new">New</x-gs::button>'),
        );
        $this->assertStringContainsString(
            'aria-busy="true" aria-disabled="true"',
            $this->render('<x-gs::button loading>Saving</x-gs::button>'),
        );
    }

    public function test_field_links_label_help_and_error(): void
    {
        $html = $this->render(
            '<x-gs::field name="email" label="Email" type="email" help="We never share it." error="Enter a valid email." />',
        );
        $this->assertStringContainsString('<label class="gs-label" for="field-email">Email</label>', $html);
        $this->assertStringContainsString('aria-describedby="field-email-error field-email-help"', $html);
        $this->assertStringContainsString('aria-invalid="true"', $html);
        $this->assertStringContainsString('<p class="gs-help" id="field-email-help">We never share it.</p>', $html);
        $this->assertStringContainsString('<p class="gs-error" id="field-email-error">Enter a valid email.</p>', $html);
        $this->assertStringContainsString('class="gs-input"', $html);
    }

    public function test_field_reads_validation_errors(): void
    {
        $errors = (new ViewErrorBag)->put('default', new MessageBag(['name' => ['Name is required.']]));
        view()->share('errors', $errors);
        $html = $this->render('<x-gs::field name="name" label="Name" />');
        $this->assertStringContainsString('Name is required.', $html);
        $this->assertStringContainsString('aria-invalid="true"', $html);
    }

    public function test_check_switch(): void
    {
        $this->assertSame(
            '<label class="gs-check"><input type="checkbox" name="public" value="1" role="switch" class="gs-switch" checked> Public profile</label>',
            $this->render('<x-gs::check type="switch" name="public" label="Public profile" checked />'),
        );
    }

    public function test_card_badge_alert_empty(): void
    {
        $this->assertSame(
            '<article class="gs-card gs-card--elevated"><header class="gs-card__header"><h3 class="gs-card__title">Hi</h3></header><div class="gs-card__body">Body</div><footer class="gs-card__footer">F</footer></article>',
            $this->render('<x-gs::card title="Hi" variant="elevated">Body<x-slot:footer>F</x-slot:footer></x-gs::card>'),
        );
        $this->assertSame(
            '<span class="gs-badge gs-badge--success">Active</span>',
            $this->render('<x-gs::badge variant="success">Active</x-gs::badge>'),
        );
        $alert = $this->render('<x-gs::alert variant="danger" title="Payment failed">Update your card.</x-gs::alert>');
        $this->assertStringContainsString('class="gs-alert gs-alert--danger"', $alert);
        $this->assertStringContainsString('role="alert"', $alert);
        $this->assertStringContainsString('<p class="gs-alert__title">Payment failed</p>', $alert);
        $brand = $this->render('<x-gs::alert variant="brand" title="New">Shared links.</x-gs::alert>');
        $this->assertStringContainsString('class="gs-alert gs-alert--brand"', $brand);
        $this->assertStringContainsString('role="status"', $brand);
        $this->assertStringContainsString('M9.94 15.5', $brand);
        $this->assertStringContainsString(
            '<h3 class="gs-empty__title">No projects</h3>',
            $this->render('<x-gs::empty title="No projects">Create one.</x-gs::empty>'),
        );
    }

    public function test_dialog(): void
    {
        $html = $this->render('<x-gs::dialog id="confirm" title="Delete?" static>Sure?</x-gs::dialog>');
        $this->assertStringContainsString('<dialog id="confirm" aria-labelledby="confirm-title" class="gs-dialog" data-gs-dialog-static>', $html);
        $this->assertStringContainsString('<h2 class="gs-dialog__title" id="confirm-title">Delete?</h2>', $html);
        $this->assertStringContainsString('data-gs-dialog-close aria-label="Close"', $html);
    }

    public function test_head_uses_nonce_and_shipped_theme_init(): void
    {
        $html = $this->render('<x-gs::head nonce="abc123" title="Capture" />');
        $script = FacadeServiceProvider::themeInit()['script'];
        $this->assertStringStartsWith('<script nonce="abc123">'.$script.'</script>', $html);
        $this->assertStringContainsString('<link rel="manifest" href="/site.webmanifest">', $html);
        $this->assertMatchesRegularExpression('#<meta property="og:image" content="https?://[^"]+/brand/og\.png">#', $html);
        $this->assertSame(
            "'sha256-".base64_encode(hash('sha256', $script, true))."'",
            FacadeServiceProvider::themeInit()['csp'],
        );
    }

    public function test_stage_from_config(): void
    {
        config(['facade.stage' => 'early_access', 'facade.feedback_url' => 'https://x.dev/f?a=1&b=2']);
        $this->assertSame(
            '<span class="gs-stage-badge gs-stage-badge--early-access" data-gs-stage-badge>Early access</span>',
            $this->render('<x-gs::stage-badge />'),
        );
        $this->assertSame('<div data-gs-stage-banner></div>', $this->render('<x-gs::stage-banner />'));
        $this->assertSame(
            '<html lang="en" data-gs-stage="early-access" data-gs-feedback-url="https://x.dev/f?a=1&amp;b=2">',
            $this->render('<html lang="en" @facadeHtmlAttributes>'),
        );

        config(['facade.stage' => 'stable']);
        $this->assertSame('', $this->render('<x-gs::stage-badge />'));
        $this->assertSame('', $this->render('<x-gs::stage-banner />'));
        $this->assertSame('<html lang="en">', $this->render('<html lang="en" @facadeHtmlAttributes>'));
    }

    public function test_stage_rejects_unsafe_feedback_urls(): void
    {
        $this->assertNull(Stage::safeFeedbackUrl('javascript:alert(1)'));
        $this->assertSame('', Stage::htmlAttributes('nope'));
    }

    public function test_logo_dark_variant_detection(): void
    {
        $dir = sys_get_temp_dir().'/facade-brand-'.uniqid();
        mkdir($dir);
        config(['facade.brand_path' => $dir, 'facade.brand_url' => '/brand/']);
        $this->assertSame(
            '<img class="gs-logo gs-logo--wordmark" src="/brand/wordmark.svg" alt="GraceSoft" data-gs-logo data-gs-logo-dark="none">',
            $this->render('<x-gs::logo kind="wordmark" alt="GraceSoft" />'),
        );
        touch($dir.'/wordmark.dark.svg');
        $this->assertStringContainsString('gs-logo-swap__dark" src="/brand/wordmark.dark.svg"', $this->render('<x-gs::logo kind="wordmark" alt="GraceSoft" />'));
        unlink($dir.'/wordmark.dark.svg');
        rmdir($dir);
    }

    public function test_icon_uses_the_sprite(): void
    {
        $this->assertSame(
            '<svg class="gs-icon" data-icon="lucide:house" aria-hidden="true" focusable="false"><use href="/icons/lucide.svg#house"></use></svg>',
            $this->render('<x-gs::icon name="lucide:house" />'),
        );
        config(['facade.icons_sprite_url' => '/assets/icons']);
        $this->assertSame(
            '<svg class="gs-icon gs-icon--lg" data-icon="ph-bold:gear" role="img" aria-label="Settings"><use href="/assets/icons/ph-bold.svg#gear"></use></svg>',
            $this->render('<x-gs::icon name="ph-bold:gear" label="Settings" class="gs-icon--lg" />'),
        );
        $this->expectException(\Throwable::class);
        $this->render('<x-gs::icon name="fa:house" />');
    }

    public function test_theme_toggle_matches_the_js_package(): void
    {
        $html = $this->render('<x-gs::theme-toggle />');
        $this->assertStringStartsWith('<button type="button" class="gs-theme-toggle" data-gs-theme-toggle aria-label="Theme">', $html);
        $this->assertSame(3, substr_count($html, 'gs-theme-toggle__icon--'));
    }
}
