{{-- Raster lockup: DomPDF does not render inline SVG reliably --}}
@if(!empty($brand_lockup_src))
    <img
        src="{{ $brand_lockup_src }}"
        class="brand-lockup-img"
        alt="Jakzen AI"
        width="280"
        height="56"
    >
@else
    <div class="brand-name">Jakzen AI</div>
@endif