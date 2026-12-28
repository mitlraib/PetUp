import React, { forwardRef } from 'react';
import {
  StyleSheet as NativeStyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
} from 'react-native';
import { isHebrew, t } from './index';

const LTR_VALUES = {
  textAlign: { right: 'left' },
  writingDirection: { rtl: 'ltr' },
  flexDirection: { 'row-reverse': 'row' },
  alignSelf: { 'flex-end': 'flex-start' },
};

function toLtr(style) {
  const result = { ...style };
  for (const [prop, values] of Object.entries(LTR_VALUES)) {
    if (values[result[prop]]) result[prop] = values[result[prop]];
  }
  return result;
}

/** Screens are laid out for Hebrew; each style resolves to its left-to-right version in English.
 * @type {typeof NativeStyleSheet.create}
 */
function create(styles) {
  const hebrew = NativeStyleSheet.create(styles);
  const english = NativeStyleSheet.create(
    Object.fromEntries(Object.entries(styles).map(([name, style]) => [name, toLtr(style)])),
  );
  const result = {};
  for (const name of Object.keys(styles)) {
    Object.defineProperty(result, name, {
      enumerable: true,
      get: () => (isHebrew() ? hebrew[name] : english[name]),
    });
  }
  return result;
}

export const StyleSheet = {
  create,
  flatten: NativeStyleSheet.flatten,
  hairlineWidth: NativeStyleSheet.hairlineWidth,
  absoluteFill: NativeStyleSheet.absoluteFill,
  absoluteFillObject: NativeStyleSheet.absoluteFillObject,
};

const translateChildren = (children) => (Array.isArray(children) ? children.map((child) => t(child)) : t(children));

export const Text = forwardRef(function Text({ children, ...props }, ref) {
  const content = translateChildren(children);
  return Array.isArray(content) ? (
    <NativeText ref={ref} {...props}>{React.Children.toArray(content)}</NativeText>
  ) : (
    <NativeText ref={ref} {...props}>{content}</NativeText>
  );
});

export const TextInput = forwardRef(function TextInput({ placeholder, textAlign, ...props }, ref) {
  return (
    <NativeTextInput
      ref={ref}
      {...props}
      placeholder={t(placeholder)}
      textAlign={!isHebrew() && textAlign === 'right' ? 'left' : textAlign}
    />
  );
});
