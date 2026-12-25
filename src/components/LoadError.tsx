import { PrimaryButton } from './Shared';

/** A part of the app could not be downloaded (no internet, or a newer version was published). The saved data is fine. */
export function LoadError() {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
      <p>Pagina nu s-a putut încărca. Verifică internetul și încearcă din nou. Progresul tău e păstrat.</p>
      <PrimaryButton onClick={() => window.location.reload()}>Reîncarcă pagina</PrimaryButton>
    </div>
  );
}
