<?php

return [
    /*
     | Product stage: alpha, beta, early-access, preview or stable (renders nothing).
     */
    'stage' => env('GRACESOFT_STAGE', 'stable'),

    /*
     | Optional "Send feedback" URL shown with pre-release stages (http(s), mailto or relative).
     */
    'feedback_url' => env('GRACESOFT_FEEDBACK_URL'),

    /*
     | Markup the button, field, check, card, badge, alert, dialog and empty components print:
     | "1.x" (gs-* classes) or "2.x" (data-* hooks and bare elements). 3.0 drops "1.x".
     | Moving over: CSS or tests of yours that name gs-* classes stop matching.
     */
    'markup' => '1.x',

    /*
     | The voice and density of every page, set on <html> by @facadeHtmlAttributes. Null: Facade's
     | default. A page can differ: @facadeHtmlAttributes(['register' => 'editorial']).
     | register: expressive (marketing), editorial (legal, docs) or quiet (admin).
     | density: spacious, comfortable or compact.
     */
    'register' => null,
    'density' => null,

    /*
     | localStorage keys an older theme switch used. A saved light or dark choice moves to
     | "gs-theme" the first time someone comes back, before the page paints.
     */
    'theme_legacy_keys' => [],

    /*
     | Where the brand/ folder is on disk (to detect .dark variants) and the URL it is served from.
     | `facade brand --out public` copies brand files to public/brand/.
     */
    'brand_path' => public_path('brand'),
    'brand_url' => '/brand/',

    /*
     | URL path where the favicon set and site.webmanifest are served.
     */
    'icons_url' => '/',

    /*
     | URL of the Lucide/Phosphor sprites for <x-gs::icon>. Copy them with
     | `npx facade icons --out public/icons` (add --scan resources to ship only icons you use).
     */
    'icons_sprite_url' => '/icons/',

    /*
     | <meta name="theme-color">, one per colour scheme.
     */
    'theme_color' => '#372aac',
    'theme_color_dark' => '#221d18',

    /*
     | URL path where @gracesoft-dev/facade's dist/fonts/ is served. When set, <x-gs::head>
     | preloads the body face (Montserrat, Latin) so text doesn't swap late. Null: no preload.
     */
    'fonts_url' => env('FACADE_FONTS_URL'),
];
