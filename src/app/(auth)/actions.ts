"use server";

// Ações que rodam NO SERVIDOR quando o aluno envia os formulários
// de entrar, cadastrar, esqueci a senha e nova senha.

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { origemDoSite } from "@/lib/origem";

// Formato da resposta que volta para a tela
export type Resposta = { erro?: string; sucesso?: string } | undefined;

// Traduz os erros do Supabase para mensagens em português
function traduzirErro(codigo?: string): string {
  switch (codigo) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Confirme seu e-mail antes de entrar. Procure o link na sua caixa de entrada (e no spam).";
    case "user_already_exists":
    case "email_exists":
      return "Já existe uma conta com este e-mail. Tente entrar.";
    case "weak_password":
      return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
    case "same_password":
      return "A nova senha precisa ser diferente da anterior.";
    case "email_address_invalid":
      return "Este e-mail não parece válido.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
    default:
      return "Algo deu errado. Tente novamente em instantes.";
  }
}

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

// ENTRAR com e-mail e senha
export async function entrar(_: Resposta, formData: FormData): Promise<Resposta> {
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: texto(formData, "email"),
    password: String(formData.get("senha") ?? ""),
  });

  if (error) return { erro: traduzirErro(error.code) };
  redirect("/painel");
}

// CADASTRAR com e-mail e senha
export async function cadastrar(_: Resposta, formData: FormData): Promise<Resposta> {
  const nome = texto(formData, "nome");
  const email = texto(formData, "email");
  const senha = String(formData.get("senha") ?? "");
  const aceitou = formData.get("aceite") === "on";

  if (nome.length < 2) return { erro: "Digite seu nome." };
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (!aceitou) {
    return { erro: "Para criar a conta, aceite os Termos de Uso e a Política de Privacidade." };
  }

  const supabase = await criarClienteServidor();
  const origem = await origemDoSite();

  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: {
      // Estes dados vão para o perfil (o banco grava a data e hora do aceite)
      data: { nome, aceite_termos: true },
      // Para onde o link do e-mail de confirmação leva
      emailRedirectTo: `${origem}/auth/confirm?next=/painel`,
    },
  });

  if (error) return { erro: traduzirErro(error.code) };

  // Se a confirmação de e-mail estiver desligada, já entra direto
  if (data.session) redirect("/painel");

  return {
    sucesso: `Quase lá! Enviamos um link de confirmação para ${email}. Abra o e-mail e toque no link para ativar sua conta. Não chegou? Veja a pasta de spam.`,
  };
}

// ESQUECI MINHA SENHA: envia o e-mail com o link para criar uma nova
export async function esqueciSenha(_: Resposta, formData: FormData): Promise<Resposta> {
  const supabase = await criarClienteServidor();
  const origem = await origemDoSite();

  const { error } = await supabase.auth.resetPasswordForEmail(texto(formData, "email"), {
    redirectTo: `${origem}/auth/confirm?next=/redefinir-senha`,
  });

  if (error?.code?.startsWith("over_")) return { erro: traduzirErro(error.code) };

  // Por segurança, a mensagem é a mesma exista ou não a conta
  return {
    sucesso:
      "Se existir uma conta com esse e-mail, você vai receber um link para criar uma nova senha em alguns minutos.",
  };
}

// NOVA SENHA: o aluno chegou aqui pelo link do e-mail (e já está logado)
export async function redefinirSenha(_: Resposta, formData: FormData): Promise<Resposta> {
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");

  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (senha !== confirmacao) return { erro: "As duas senhas não são iguais." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: senha });

  if (error) return { erro: traduzirErro(error.code) };
  redirect("/painel");
}

// ENTRAR COM GOOGLE: manda o aluno para a tela de login do Google
export async function entrarComGoogle() {
  const supabase = await criarClienteServidor();
  const origem = await origemDoSite();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origem}/auth/confirm?next=/painel` },
  });

  if (error || !data.url) redirect("/entrar?erro=google");
  redirect(data.url);
}
