import { type ValibotObjectSchema, type ValidatorOutput } from '#shared/services/ValidatorService.ts';
import * as v from 'valibot'
import { toTypedSchema as veeValidateToTypedSchema } from '@vee-validate/valibot';
import { useForm as useVeeValidateForm, useField, type FormContext, type FormOptions, type GenericObject } from 'vee-validate';
import toast from '#client/facades/toast.ts';
import type { Ref } from 'vue';


export interface ValibotFormOptions<T extends ValibotObjectSchema = ValibotObjectSchema> 
    extends Omit<FormOptions<v.InferInput<T>, v.InferOutput<T>>, 'validationSchema'> {}

export interface ValibotFormResultObject<T extends ValibotObjectSchema>
    extends GenericObject,
    FormContext<ValidatorOutput<T>>
    {}


export function useValibotForm<T extends ValibotObjectSchema = ValibotObjectSchema>(schema: T, options: ValibotFormOptions<T> = {}): FormContext<v.InferInput<T>, v.InferOutput<T>> {
    return useVeeValidateForm({
        ...options,
        validationSchema: veeValidateToTypedSchema(schema as any),
    }) as any
}

export function toastErrorBag(errorBag: Ref<Partial<Record<any, string[]>>, Partial<Record<any, string[]>>>) {
    for (const [field, error] of Object.entries(errorBag.value)) {
        toast.error(`${field}: ${error}`)
    }
}

export const useForm = useValibotForm;

export const toTypedSchema = veeValidateToTypedSchema;

export { useField }
