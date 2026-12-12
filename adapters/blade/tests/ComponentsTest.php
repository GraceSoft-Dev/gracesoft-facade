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

    public function test_html_attributes_from_config_and_per_page(): void
    {
        config(['facade.register' => 'quiet', 'facade.theme_legacy_keys' => ['old-theme']]);
        $this->assertSame(
            '<html data-register="quiet" data-gs-theme-keys="old-theme">',
            $this->render('<html @facadeHtmlAttributes>'),
        );
        $this->assertStringContainsString(
            'data-register="editorial" data-density="compact"',
            $this->render("<html @facadeHtmlAttributes(['register' => 'editorial', 'density' => 'compact'])>"),
        );
        $this->expectException(\Throwable::class);
        $this->render("<html @facadeHtmlAttributes(['register' => 'loud'])>");
    }

    public function test_modal_and_drawer(): void
    {
        $html = $this->render('<x-gs::modal id="m" title="Rename" static>Body<x-slot:footer>F</x-slot:footer></x-gs::modal>');
        $this->assertStringContainsString('<dialog id="m" data-component="modal" aria-labelledby="m-title" data-dismissible="false">', $html);
        $this->assertStringContainsString('data-modal-close aria-label="Close"></button></header>', $html);
        $this->assertStringContainsString('<footer>F</footer>', $html);
        $this->assertStringContainsString(
            'data-variant="drawer" data-side="right"',
            $this->render('<x-gs::modal id="d" title="Filters" side="right">x</x-gs::modal>'),
        );
    }

    public function test_tabs_link_tabs_to_panels(): void
    {
        $html = $this->render(<<<'BLADE'
            <x-gs::tabs id="acc" label="Account" selected="b" :tabs="['a' => 'Profile', 'b' => 'Security']">
                <x-gs::tab-panel name="a">A</x-gs::tab-panel>
                <x-gs::tab-panel name="b">B</x-gs::tab-panel>
            </x-gs::tabs>
            BLADE);
        $this->assertStringContainsString('<div role="tablist" aria-label="Account">', $html);
        $this->assertStringContainsString('id="acc-b-tab" aria-selected="true" aria-controls="acc-b">Security</button>', $html);
        $this->assertStringContainsString('<div role="tabpanel" id="acc-a" aria-labelledby="acc-a-tab" tabindex="0" hidden>A</div>', $html);
        $this->assertStringContainsString('<div role="tabpanel" id="acc-b" aria-labelledby="acc-b-tab" tabindex="0">B</div>', $html);
    }

    public function test_accordion(): void
    {
        $this->assertSame(
            '<div data-component="accordion" data-multiple="true">'
            .'<h2><button type="button" data-accordion-trigger aria-expanded="true">One</button></h2><div data-accordion-panel>1</div>'
            .'<h2><button type="button" data-accordion-trigger aria-expanded="false">Two</button></h2><div data-accordion-panel hidden="until-found">2</div>'
            .'</div>',
            $this->render('<x-gs::accordion multiple :level="2"><x-gs::accordion-item title="One" open>1</x-gs::accordion-item><x-gs::accordion-item title="Two">2</x-gs::accordion-item></x-gs::accordion>'),
        );
    }

    public function test_dropdown(): void
    {
        $html = $this->render('<x-gs::dropdown label="Actions" align="end"><x-gs::dropdown-item href="/edit">Edit</x-gs::dropdown-item><x-gs::dropdown-item variant="danger" separator>Delete</x-gs::dropdown-item></x-gs::dropdown>');
        $this->assertStringContainsString('<div data-component="dropdown" data-align="end">', $html);
        $this->assertStringContainsString('<ul role="menu" data-dropdown-menu aria-label="Actions" hidden><li role="none"><a href="/edit" role="menuitem">Edit</a></li>', $html);
        $this->assertStringContainsString('<li role="separator"></li><li role="none"><button type="button" role="menuitem" data-variant="danger">Delete</button></li>', $html);
    }

    public function test_breadcrumb(): void
    {
        $this->assertSame(
            '<nav aria-label="Breadcrumb" data-breadcrumb><ol><li><a href="/">Home</a></li><li><a aria-current="page">R &amp; D</a></li></ol></nav>',
            $this->render('<x-gs::breadcrumb :items="[\'Home\' => \'/\', \'R & D\' => null]" />'),
        );
    }

    public function test_pagination(): void
    {
        $page = fn (int $total, int $current) => new \Illuminate\Pagination\LengthAwarePaginator([], $total, 10, $current, ['path' => '/invoices']);
        $html = $this->render('<x-gs::pagination :paginator="$p" />', ['p' => $page(300, 1)]);
        $this->assertStringContainsString('<li><a role="link" aria-disabled="true">Previous</a></li>', $html);
        $this->assertStringContainsString('<a href="/invoices?page=1" aria-label="Page 1" aria-current="page">1</a>', $html);
        $this->assertStringContainsString('<li><span aria-hidden="true">…</span></li>', $html);
        $this->assertStringContainsString('<a href="/invoices?page=2" rel="next">Next</a>', $html);
        $this->assertSame('', $this->render('<x-gs::pagination :paginator="$p" />', ['p' => $page(5, 1)]));
        $simple = new \Illuminate\Pagination\Paginator([1, 2, 3], 2, 2, ['path' => '/log']);
        $this->assertSame(
            '<nav aria-label="Pagination" data-pagination><ul><li><a href="/log?page=1" rel="prev">Previous</a></li><li><a href="/log?page=3" rel="next">Next</a></li></ul></nav>',
            $this->render('<x-gs::pagination :paginator="$p" />', ['p' => $simple]),
        );
    }

    public function test_v2_markup_for_the_1x_components(): void
    {
        config(['facade.markup' => '2.x']);
        $all = [
            '<button type="button" data-variant="tertiary" data-size="sm">Skip</button>' => '<x-gs::button variant="ghost" size="sm">Skip</x-gs::button>',
            '<span data-badge data-variant="error">Late</span>' => '<x-gs::badge variant="danger">Late</x-gs::badge>',
            '<span data-badge>Draft</span>' => '<x-gs::badge>Draft</x-gs::badge>',
            '<div data-alert data-variant="error" role="alert"><div><p><strong>Failed</strong></p><p>Try again.</p></div></div>' => '<x-gs::alert variant="danger" title="Failed">Try again.</x-gs::alert>',
            '<article data-card><h3>Hi</h3><div>Body</div><div data-actions>F</div></article>' => '<x-gs::card title="Hi">Body<x-slot:footer>F</x-slot:footer></x-gs::card>',
            '<section data-card data-variant="empty"><h3>None</h3><p>Add one.</p></section>' => '<x-gs::empty title="None">Add one.</x-gs::empty>',
            '<label><input type="checkbox" name="a" value="1" role="switch"> On</label>' => '<x-gs::check type="switch" name="a" label="On" />',
        ];
        foreach ($all as $expected => $blade) {
            $this->assertSame($expected, $this->render($blade));
        }
        $field = $this->render('<x-gs::field name="email" label="Email" help="Private." error="Required." />');
        $this->assertStringContainsString('<div data-field><label for="field-email">Email</label>', $field);
        $this->assertStringContainsString('<p data-hint id="field-email-help">Private.</p><p data-error id="field-email-error">Required.</p>', $field);
        $dialog = $this->render('<x-gs::dialog id="c" title="Delete?" static class="wide">Sure?<x-slot:footer>F</x-slot:footer></x-gs::dialog>');
        $this->assertStringContainsString('<dialog id="c" data-component="modal" aria-labelledby="c-title" data-dismissible="false" class="wide">', $dialog);
        $this->assertStringContainsString('<footer>F</footer>', $dialog);
        $this->assertStringNotContainsString('gs-', $dialog.$field);
    }
}
