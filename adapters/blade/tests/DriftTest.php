<?php

namespace GraceSoft\Facade\Tests;

use GraceSoft\Facade\FacadeServiceProvider;
use Illuminate\Support\Facades\Blade;
use Orchestra\Testbench\TestCase;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * V2-M10 drift test: every Blade component that has a counterpart in @gracesoft-dev/facade/server
 * renders the same HTML. The server half is tests/fixtures/drift.json, written by
 * scripts/drift-fixtures.mjs from dist/server.js (tests/unit/drift.test.ts keeps it current).
 */
class DriftTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [FacadeServiceProvider::class];
    }

    public static function cases(): array
    {
        $cases = json_decode(file_get_contents(__DIR__.'/fixtures/drift.json'), true);

        return array_combine(array_column($cases, 'name'), array_map(fn ($c) => [$c], $cases));
    }

    /** Collapse incidental whitespace between and inside tags (Blade's and template literals'). */
    private static function normalise(string $html): string
    {
        $html = preg_replace('/>\s+</', '><', $html);
        $html = preg_replace('/\s+/', ' ', $html);

        return trim(preg_replace('/\s+>/', '>', $html));
    }

    /** <head> fragments: the theme script must come first; the rest may be in any order. */
    private static function tags(string $html): array
    {
        preg_match_all('#<script\b[^>]*>.*?</script>|<[^>]+>#s', self::normalise($html), $m);
        $tags = $m[0];
        $first = array_shift($tags);
        sort($tags);

        return [$first, ...$tags];
    }

    #[DataProvider('cases')]
    public function test_blade_matches_the_server_helpers(array $case): void
    {
        config($case['config']);
        $blade = Blade::render($case['blade']);

        if ($case['compare'] === 'tags') {
            $this->assertSame(self::tags($case['html']), self::tags($blade), $case['name']);
        } else {
            $this->assertSame(self::normalise($case['html']), self::normalise($blade), $case['name']);
        }
    }
}
