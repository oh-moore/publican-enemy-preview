// Original vector ephemera. Geographic base is Natural Earth public-domain data.
export const artDefinitions = `<defs>
<pattern id="sea-grain" width="23" height="21" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".65" fill="#723723" opacity=".12"/><circle cx="14" cy="15" r=".5" fill="#fff8df" opacity=".25"/></pattern>
<symbol id="atlas-pint" viewBox="0 0 100 125"><path d="M19 20Q50 9 81 20L71 109Q49 120 29 109Z" fill="#ffefb5" stroke="#283349" stroke-width="3"/><path d="M23 40Q49 46 77 40L68 105Q49 114 32 105Z" fill="#283349"/><path d="M19 20Q28 1 42 14Q56 0 67 13Q84 9 81 29Q49 37 19 29Z" fill="#fff8df" stroke="#283349" stroke-width="3"/><path d="M40 51L45 96" stroke="#fff8df" stroke-width="3"/></symbol>
<symbol id="atlas-pub" viewBox="0 0 145 150"><path d="M15 45L73 9L132 45V140H15Z" fill="#efe7ba" stroke="#283349" stroke-width="3"/><path d="M7 47L73 4L139 47" fill="none" stroke="#283349" stroke-width="5"/><path d="M17 49H130V73H17Z" fill="#365e4b" stroke="#283349" stroke-width="2"/><text x="74" y="66" text-anchor="middle" fill="#fff8df" font-size="15" font-family="Georgia">THE LOCAL</text><path d="M27 85H55V117H27ZM90 85H118V117H90Z" fill="#79aba1" stroke="#283349" stroke-width="3"/><path d="M65 83H82V139H65Z" fill="#ce7851" stroke="#283349" stroke-width="3"/><path d="M41 86V117M28 101H55M103 85V117M90 101H118" stroke="#283349" stroke-width="2"/><circle cx="76" cy="113" r="2" fill="#283349"/><path d="M10 141H137" stroke="#283349" stroke-width="5"/></symbol>
<symbol id="atlas-plane" viewBox="0 0 150 90"><path d="M9 39L56 42L87 7L101 10L83 45L133 49Q150 57 132 61L80 61L94 83L81 84L56 61L20 58L4 73L0 67L10 51Z" fill="#ffefb5" stroke="#283349" stroke-width="3"/></symbol>
<symbol id="atlas-boat" viewBox="0 0 130 115"><path d="M14 83H120L100 104H35Z" fill="#365e4b" stroke="#283349" stroke-width="3"/><path d="M69 4V84M68 8L23 72H68ZM77 26L110 72H77Z" fill="#fff8df" stroke="#283349" stroke-width="3"/><path d="M2 110q12-9 24 0t24 0t24 0t24 0t24 0" fill="none" stroke="#283349" stroke-width="2"/></symbol>
<symbol id="atlas-palm" viewBox="0 0 120 140"><path d="M57 129Q82 88 67 48" fill="none" stroke="#283349" stroke-width="10"/><path d="M67 48Q20 10 4 51Q32 29 67 48Q40 54 24 88Q31 45 67 48Q63 3 97 10Q76 26 67 48Q113 9 118 54Q93 32 67 48Q115 45 110 88Q96 58 67 48Z" fill="#365e4b" stroke="#283349" stroke-width="2"/><path d="M30 133q31-12 61 0" fill="none" stroke="#283349" stroke-width="3"/></symbol>
<symbol id="atlas-compass" viewBox="0 0 100 100"><circle cx="50" cy="50" r="32" fill="none" stroke="#283349" stroke-width="1.5"/><path d="M50 12L60 42L88 50L60 58L50 88L40 58L12 50L40 42Z" fill="#fff1cb" stroke="#283349" stroke-width="2"/><path d="M50 12V50L60 42ZM50 50V88L40 58Z" fill="#283349"/><text x="50" y="9" text-anchor="middle" font-size="9" fill="#283349">N</text></symbol>
</defs>`;
export const worldArt = `<g class="world-ephemera" aria-hidden="true" pointer-events="none">
<path d="M250 206Q390 75 567 176M615 195Q830 65 1033 205M1010 300Q830 480 640 400" class="flight-path"/>
<use href="#atlas-plane" x="365" y="97" width="80" height="48" transform="rotate(-13 405 120)"/>
<use href="#atlas-pint" x="217" y="215" width="63" height="79" transform="rotate(-12 245 250)"/>
<use href="#atlas-pub" x="510" y="83" width="77" height="80" transform="rotate(-9 550 130)"/>
<use href="#atlas-pint" x="1020" y="200" width="60" height="75" transform="rotate(13 1050 240)"/>
<use href="#atlas-boat" x="400" y="363" width="75" height="67"/>
<use href="#atlas-palm" x="904" y="330" width="62" height="72" transform="rotate(9 935 370)"/>
<use href="#atlas-compass" x="80" y="411" width="83" height="83"/>
<g class="sea-label"><text x="438" y="285" transform="rotate(-16 438 285)">ATLANTIC</text><text x="466" y="303" transform="rotate(-16 466 303)">OCEAN</text><text x="95" y="340">PACIFIC OCEAN</text><text x="772" y="416">INDIAN OCEAN</text></g>
<g class="sea-waves"><path d="M85 310q8-7 16 0t16 0M130 389q8-7 16 0t16 0M472 334q8-7 16 0t16 0M776 445q8-7 16 0t16 0M1100 320q8-7 16 0t16 0M420 465q8-7 16 0t16 0"/></g></g>`;
