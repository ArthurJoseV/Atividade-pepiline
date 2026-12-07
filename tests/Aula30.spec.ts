import { test, expect, Page } from '@playwright/test';

test.use({ baseURL: 'https://www.saucedemo.com', actionTimeout: 5000 });
async function logar(page: Page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
}

async function irParaCheckout(page: Page) {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.locator('[data-test="checkout"]').click();
}

test('01 - login válido leva para a vitrine', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  // Confirmei que a senha é 'secret_sauce'. O erro de digitação em 'secret_sause' impedia o login.
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/inventory\.html/);
});

test('02 - vitrine mostra o título Products', async ({ page }) => {
  await logar(page);
  // Troquei 'Produtos' por 'Products' porque a vitrine exibe o título em inglês.
  await expect(page.locator('[data-test="title"]')).toHaveText('Products');
});

test('03 - vitrine mostra 6 produtos', async ({ page }) => {
  await logar(page);
  // Corrigi a contagem de 5 para 6 porque o catálogo mostra seis produtos.
  await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(6);
});

test('04 - usuário bloqueado não consegue entrar', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('locked_out_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  // Incluí 'Sorry,' e ajustei 'this' para minúscula para conferir a mensagem inteira de bloqueio.
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Sorry, this user has been locked out.');
});

test('05 - login sem usuário mostra erro', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  // Corrigi a mensagem esperada para 'Username is required' porque deixei o campo de usuário vazio.
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username is required');
});

test('06 - login sem senha mostra erro', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="login-button"]').click();
  // Troquei 'erro' por 'error' no seletor porque esse é o data-test da mensagem.
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Password is required');
});

test('07 - login com usuário inexistente mostra erro', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('usuario_qualquer');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  // Corrigi o nome do botão de 'Entrar' para 'Login' para que o clique envie o formulário.
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username and password do not match any user in this service');
});

test('08 - adicionar um produto mostra 1 no carrinho', async ({ page }) => {
  await logar(page);
  // Troquei o clique de remover pelo de adicionar, pois a mochila ainda estava fora do carrinho.
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
});

test('09 - adicionar dois produtos mostra 2 no carrinho', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  // Corrigi o contador esperado de 3 para 2 porque adicionei apenas a mochila e a lanterna.
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
});

test('10 - remover o produto esvazia o carrinho', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
  // Corrigi a verificação de visibilidade porque o contador desaparece quando removo o último produto.
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toBeHidden();
});

test('11 - ordenar de Z a A', async ({ page }) => {
  await logar(page);
  // Troquei 'az' por 'za' porque o cenário pede os nomes em ordem de Z a A.
  await page.locator('[data-test="product-sort-container"]').selectOption('za');
  await expect(page.locator('[data-test="inventory-item-name"]').first()).toHaveText('Test.allTheThings() T-Shirt (Red)');
});

test('12 - ordenar pelo menor preço', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="product-sort-container"]').selectOption('lohi');
  // Corrigi o menor preço esperado de $9.99 para $7.99, que é o preço do Sauce Labs Onesie.
  await expect(page.locator('[data-test="inventory-item-price"]').first()).toHaveText('$7.99');
});

test('13 - ordenar pelo maior preço', async ({ page }) => {
  await logar(page);
  // Substituí 'highlow' por 'hilo' porque esse é o valor da opção de preço decrescente.
  await page.locator('[data-test="product-sort-container"]').selectOption('hilo');
  await expect(page.locator('[data-test="inventory-item-name"]').first()).toHaveText('Sauce Labs Fleece Jacket');
});

test('14 - abrir os detalhes de um produto', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="inventory-item-name"]').filter({ hasText: 'Sauce Labs Backpack' }).click();
  // Corrigi a URL esperada porque o link da mochila abre /inventory-item.html?id=4 e eu procurava 'produto'.
  await expect(page).toHaveURL('/inventory-item.html?id=4');
  // Espero que apareça só a mochila porque os seis nomes da vitrine ainda podem estar na tela durante a navegação.
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText(['Sauce Labs Backpack']);
});

test('15 - carrinho mostra o produto adicionado', async ({ page }) => {
  await logar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  // Troquei 'shopping-cart' por 'shopping-cart-link' para clicar no link que abre o carrinho.
  await page.locator('[data-test="shopping-cart-link"]').click();
  await expect(page.locator('[data-test="title"]')).toHaveText('Your Cart');
  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
});

test('16 - checkout sem primeiro nome mostra erro', async ({ page }) => {
  await irParaCheckout(page);
  // Eu deixava o sobrenome em branco por engano. Preenchi esse campo e deixei só o primeiro nome vazio.
  await page.locator('[data-test="lastName"]').fill('Silva');
  await page.locator('[data-test="postalCode"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Error: First Name is required');
});

test('17 - checkout sem CEP mostra erro', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="lastName"]').fill('Silva');
  // Removi o preenchimento do CEP porque o campo deve ficar vazio. O seletor 'postal-code' também impedia o envio.
  await page.locator('[data-test="continue"]').click();
  await expect(page.locator('[data-test="error"]')).toHaveText('Error: Postal Code is required');
});

test('18 - resumo mostra o total com imposto', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="lastName"]').fill('Silva');
  await page.locator('[data-test="postalCode"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  // Eu esperava só o subtotal de $29.99. Somei os $2.40 de imposto e corrigi o total para $32.39.
  await expect(page.locator('[data-test="total-label"]')).toHaveText('Total: $32.39');
});

test('19 - compra completa mostra agradecimento', async ({ page }) => {
  await irParaCheckout(page);
  await page.locator('[data-test="firstName"]').fill('Ana');
  await page.locator('[data-test="lastName"]').fill('Silva');
  await page.locator('[data-test="postalCode"]').fill('50000-000');
  await page.locator('[data-test="continue"]').click();
  await page.locator('[data-test="finish"]').click();
  // Acrescentei a exclamação que faltava no texto esperado para conferir a confirmação completa.
  await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
});

test('20 - logout volta para a tela de login', async ({ page }) => {
  await logar(page);
  // Abri o menu antes de clicar em logout porque o link ficava oculto com o menu fechado.
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.locator('#logout_sidebar_link').click();
  await expect(page.locator('[data-test="login-button"]')).toBeVisible();
});
