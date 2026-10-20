<?php

namespace GraceSoft\Facade;

/**
 * Product stage helpers. Mirrors src/js/stages.ts in @gracesoft-dev/facade.
 */
final class Stage
{
    public const STAGES = ['alpha', 'beta', 'early-access', 'preview', 'stable'];

    public const LABELS = [
        'alpha' => 'Alpha',
        'beta' => 'Beta',
        'early-access' => 'Early access',
        'preview' => 'Preview',
        'stable' => '',
    ];

    /** Normalise any input to a valid stage. Unknown or empty → stable. */
    public static function normalise(?string $value): string
    {
        $v = preg_replace('/[\s_]+/', '-', strtolower(trim((string) $value)));

        return in_array($v, self::STAGES, true) ? $v : 'stable';
    }

    /** Only http(s), mailto and relative URLs are accepted. */
    public static function safeFeedbackUrl(?string $value): ?string
    {
        $v = trim((string) $value);
        if ($v === '') {
            return null;
        }

        return preg_match('#^(https?://|/(?!/)|mailto:)#i', $v) ? $v : null;
    }

    /** ` data-gs-stage="beta" data-gs-feedback-url="…"`, or '' when stable. */
    public static function htmlAttributes(?string $stage, ?string $feedbackUrl = null): string
    {
        $stage = self::normalise($stage);
        if ($stage === 'stable') {
            return '';
        }
        $attrs = ' data-gs-stage="'.$stage.'"';
        $url = self::safeFeedbackUrl($feedbackUrl);
        if ($url !== null) {
            $attrs .= ' data-gs-feedback-url="'.e($url).'"';
        }

        return $attrs;
    }
}
