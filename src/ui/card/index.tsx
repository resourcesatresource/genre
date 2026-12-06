import React, { ReactNode } from "react";

import { useTheme } from "../../theme";
import { SpacingNames } from "../../theme/typings";

const getResponsivePaddingClass = (padding: SpacingNames, fallback: number) => {
  if (padding === "xl") {
    return "p-3 p-sm-4 p-md-5";
  }

  if (padding === "lg") {
    return "p-3 p-sm-4";
  }

  return `p-${fallback}`;
};

const Card: React.FC<{
  radius?: SpacingNames
  padding?: SpacingNames
  marginTop?: SpacingNames
  marginBottom?: SpacingNames
  hideShadow?: boolean
  children?: ReactNode
}> = ({
  radius = "md",
  padding = "sm",
  marginTop = "md",
  marginBottom = "md",
  hideShadow = false,
  ...props
}) => {
  const theme = useTheme();
  const paddingClass = getResponsivePaddingClass(
    padding,
    theme.spacing[padding]
  );

  return (
    <div
      className={`container border border-secondary-subtle ${paddingClass} rounded-${theme.spacing[radius]} mt-${theme.spacing[marginTop]} mb-${theme.spacing[marginBottom]}`}
      style={{
        ...(!hideShadow && { boxShadow: theme.styles.shadow.md }),
      }}
    >
      {props.children}
    </div>
  );
};

export default Card;
