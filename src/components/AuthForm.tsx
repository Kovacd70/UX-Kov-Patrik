import { useState } from "react";
import { Link } from "react-router";
import Button from "./Button";
import TextField from "./TextField";

export default function AuthForm({
  register = false,
  onSuccess,
  onGuest,
}: {
  register?: boolean;
  onSuccess: () => void;
  onGuest: () => void;
}) {
  const fieldNames = register
    ? ["Meno", "Priezvisko", "E-mail", "Preukaz ŤZP", "Heslo", "Potvrdenie hesla"]
    : ["E-mail alebo meno", "Heslo"];
  const placeholders: Record<string, string> = {
    "E-mail alebo meno": "meno@priklad.sk",
    Meno: "Jozo priklad",
    Priezvisko: "Mrkvicka priklad",
    "E-mail": "JozoMrkvicka@priklad.sk",
    "Preukaz ŤZP": "Informácie o svojom ŤZP preukaze",
    Heslo: "Zadajte heslo",
    "Potvrdenie hesla": "Zadajte heslo",
  };
  const autoCompletes: Record<string, string> = {
    Meno: "given-name",
    Priezvisko: "family-name",
    "E-mail": "email",
    "E-mail alebo meno": "username",
    "Preukaz ŤZP": "off",
    Heslo: register ? "new-password" : "current-password",
    "Potvrdenie hesla": "new-password",
  };
  const [values, setValues] = useState<Record<string, string>>({});

  return (
    <form
      className="form-column"
      onSubmit={(event) => {
        event.preventDefault();
        onSuccess();
      }}
    >
      <h1>{register ? "Vytvoriť konto" : "Prihlásenie"}</h1>
      {fieldNames.map((name) => (
        <TextField
          key={name}
          label={name}
          type={name.toLowerCase().includes("hesl") ? "password" : "text"}
          value={values[name] ?? ""}
          placeholder={placeholders[name] ?? name}
          autoComplete={autoCompletes[name]}
          onChange={(value) => setValues((current) => ({ ...current, [name]: value }))}
        />
      ))}
      <Button type="submit" full>
        {register ? "Vytvoriť konto" : "Prihlásiť sa"}
      </Button>
      <Link
        className="button button--secondary button--full auth-switch"
        to={register ? "/prihlasenie" : "/registracia"}
      >
        {register ? "Máte konto? Prihlásiť sa" : "Nemáte konto? Vytvoriť konto"}
      </Link>
      <Button tone="ghost" type="button" full onClick={onGuest}>
        Pokračovať bez prihlásenia
      </Button>
      <p className="muted small">
        Preukaz ŤZP sa overí raz pri registrácii a ostane uložený vo vašom profile.
      </p>
    </form>
  );
}
