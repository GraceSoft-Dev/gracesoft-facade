<?php

namespace GraceSoft\Facade;

use InvalidArgumentException;

/**
 * Attributes for <html>. Mirrors htmlAttributes() in @gracesoft-dev/facade/server.
 */
final class Html
{
    public const REGISTERS = ['expressive', 'editorial', 'quiet'];

    public const DENSITIES = ['spacious', 'comfortable', 'compact'];

    /**
     * Everything @facadeHtmlAttributes prints, from config/facade.php.
     *
     * @param  array{register?: ?string, density?: ?string}  $overrides  for this page only
     */
    public static function attributes(array $overrides = []): string
    {
        $options = $overrides + [
            'register' => config('facade.register'),
            'density' => config('facade.density'),
        ];
        $keys = implode(' ', (array) config('facade.theme_legacy_keys', []));

        return Stage::htmlAttributes(config('facade.stage'), config('facade.feedback_url'))
            .self::oneOf('register', $options['register'], self::REGISTERS)
            .self::oneOf('density', $options['density'], self::DENSITIES)
            .($keys === '' ? '' : ' data-gs-theme-keys="'.e($keys).'"');
    }

    private static function oneOf(string $name, ?string $value, array $allowed): string
    {
        if ($value === null || $value === '') {
            return '';
        }
        if (! in_array($value, $allowed, true)) {
            throw new InvalidArgumentException("Unknown {$name} \"{$value}\": use ".implode(', ', $allowed));
        }

        return " data-{$name}=\"{$value}\"";
    }
}
