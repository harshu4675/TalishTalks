import { useEffect, useState } from "react";

import { initialOf } from "../../core/utils/text.js";

export default function Avatar({
  src,
  name = "",
  size = "md",
  online = false,
  offline = false,
  className = "",
  ...rest
}) {
  const showPresence = online || offline;
  const presenceClass = online ? "avatar__presence--online" : "avatar__presence--offline";
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [src]);

  return (
    <span className={`avatar avatar--${size} ${className}`.trim()} {...rest}>
      {src && !imageFailed ? (
        <img src={src} alt={name ?`${name}'s avatar` : "Avatar"} loading="lazy" decoding="async" onError={() => setImageFailed(true)} />
      ) : (
        <span aria-hidden="true">{initialOf(name)}</span>
      )}
      {showPresence ? (
        <span
          className={`avatar__presence ${presenceClass}`}
          title={online ? "Online" : "Offline"}
        />
      ) : null}
    </span>
  );
}
