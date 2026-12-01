/* eslint-disable @next/next/no-img-element -- the Payload admin renders outside next/image's pipeline */

/** Login-screen logo for the Payload admin: the watchdog mark and wordmark. */
export function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <img src='/brand/mark-white.svg' alt='' width={44} height={44} />
      <span
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: 30,
          letterSpacing: '-0.01em',
          color: '#ffffff',
        }}
      >
        Watchdog Media
        <sup style={{ fontSize: '0.45em', color: '#a4a1aa', marginLeft: 2 }}>™</sup>
      </span>
    </div>
  );
}

/** Small mark shown in the admin's navigation. */
export function Icon() {
  return <img src='/brand/mark-white.svg' alt='Watchdog Media' width={26} height={26} />;
}
