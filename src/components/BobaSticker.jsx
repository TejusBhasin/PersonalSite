import useSiteTheme from "@/hooks/useSiteTheme";

// Boba, the golden doodle, only turns up in the Boba theme. Decorative: no link, no controls.
const BOBA_SRC =
  "https://media.base44.com/images/public/6a29e04307b892bb19072d29/210e6bb00f30c89bda8d95f5a8f3306d_generated_image.png";

export default function BobaSticker() {
  const { skin } = useSiteTheme();
  if (skin !== "boba") return null;

  return (
    <div className="boba-sticker" aria-hidden="true">
      <img src={BOBA_SRC} alt="" width="84" height="84" loading="lazy" />
      <span>boba</span>
    </div>
  );
}