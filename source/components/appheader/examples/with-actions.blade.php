@appHeader([
    'title' => 'Evenemang',
    'backHref' => '#',
    'color' => 'primary',
])
    @slot('end')
        <button type="button" class="c-appheader__button" aria-label="Share">
            @icon(['icon' => 'share', 'size' => 'md'])
            @endicon
        </button>
        <button type="button" class="c-appheader__button" aria-label="Save as favorite">
            @icon(['icon' => 'favorite', 'size' => 'md'])
            @endicon
        </button>
    @endslot
@endappHeader
