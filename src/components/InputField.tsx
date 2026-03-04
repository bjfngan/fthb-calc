"use client";

import React from "react";
import * as InputUI from "@/components/ui/input";
import * as LabelUI from "@/components/ui/label";
import * as HintUI from "@/components/ui/hint";

interface InputFieldProps {
  label: string;
  id: string;
  value: string | number;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  helpText?: string;
}

export default function InputField({
  label,
  id,
  value,
  onChange,
  prefix,
  suffix,
  min,
  max,
  step = 1,
  helpText,
}: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <LabelUI.Root htmlFor={id}>{label}</LabelUI.Root>

      <InputUI.Root>
        <InputUI.Wrapper>
          {prefix && <InputUI.InlineAffix>{prefix}</InputUI.InlineAffix>}
          <InputUI.Input
            id={id}
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(e.target.value)}
          />
          {suffix && <InputUI.InlineAffix>{suffix}</InputUI.InlineAffix>}
        </InputUI.Wrapper>
      </InputUI.Root>

      {helpText && <HintUI.Root>{helpText}</HintUI.Root>}
    </div>
  );
}
