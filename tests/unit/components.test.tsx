import * as furboboGossip from "@my-ui/furbobo-gossip";
import * as ghostlyGrove from "@my-ui/ghostly-grove";
import * as interKnot from "@my-ui/inter-knot";
import * as prts from "@my-ui/prts";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vite-plus/test";

afterEach(cleanup);

describe.each([
  ["inter-knot", "ik", interKnot],
  ["ghostly-grove", "gg", ghostlyGrove],
  ["furbobo-gossip", "fg", furboboGossip],
  ["prts", "pr", prts],
] as const)("%s", (_, prefix, ui) => {
  test("Button keeps its class and appends the consumer's", () => {
    render(<ui.Button className="mt-2">保存</ui.Button>);
    const button = screen.getByRole("button", { name: "保存" });
    expect(button.className).toBe(`${prefix}-button mt-2`);
    expect(button.dataset.variant).toBe("default");
  });

  test("Badge renders through render", () => {
    render(<ui.Badge render={<a href="#tag" />}>官方</ui.Badge>);
    const link = screen.getByRole("link", { name: "官方" });
    expect(link.className).toBe(`${prefix}-badge`);
  });

  test("Dialog.Close without children renders the UI's close mark", () => {
    render(
      <ui.Dialog.Root defaultOpen>
        <ui.Dialog.Portal>
          <ui.Dialog.Popup>
            <ui.Dialog.Title>标题</ui.Dialog.Title>
            <ui.Dialog.Close />
          </ui.Dialog.Popup>
        </ui.Dialog.Portal>
      </ui.Dialog.Root>,
    );
    const close = screen.getByRole("button", { name: "Close" });
    expect(close.className).toBe(`${prefix}-dialog__close`);
    expect(close.querySelectorAll(`.${prefix}-mark`)).toHaveLength(1);
  });

  test("Dialog closes from the consumer's own button", async () => {
    render(
      <ui.Dialog.Root defaultOpen>
        <ui.Dialog.Portal>
          <ui.Dialog.Backdrop />
          <ui.Dialog.Popup>
            <ui.Dialog.Header>
              <ui.Dialog.Title>重置</ui.Dialog.Title>
            </ui.Dialog.Header>
            <ui.Dialog.Body>
              <ui.Dialog.Description>无法撤销</ui.Dialog.Description>
            </ui.Dialog.Body>
            <ui.Dialog.Close className="own">取消</ui.Dialog.Close>
          </ui.Dialog.Popup>
        </ui.Dialog.Portal>
      </ui.Dialog.Root>,
    );
    const dialog = screen.getByRole("dialog", { name: "重置", description: "无法撤销" });
    expect(dialog.className).toBe(`${prefix}-dialog__popup`);
    const cancel = screen.getByRole("button", { name: "取消" });
    expect(cancel.className).toBe("own");
    fireEvent.click(cancel);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  test("Tabs show the panel of the chosen tab", () => {
    render(
      <ui.Tabs.Root defaultValue="post">
        <ui.Tabs.List>
          <ui.Tabs.Tab value="post" className={({ active }) => (active ? "on" : "off")}>
            帖子
          </ui.Tabs.Tab>
          <ui.Tabs.Tab value="reply">回复</ui.Tabs.Tab>
          <ui.Tabs.Indicator />
        </ui.Tabs.List>
        <ui.Tabs.Panel value="post">帖子内容</ui.Tabs.Panel>
        <ui.Tabs.Panel value="reply">回复内容</ui.Tabs.Panel>
      </ui.Tabs.Root>,
    );
    const post = screen.getByRole("tab", { name: "帖子" });
    expect(post.className).toBe(`${prefix}-tabs__tab on`);
    fireEvent.click(screen.getByRole("tab", { name: "回复" }));
    expect(post.className).toBe(`${prefix}-tabs__tab off`);
    expect(screen.getByRole("tabpanel").textContent).toBe("回复内容");
  });

  test("Tooltip opens on focus", async () => {
    render(
      <ui.Tooltip.Provider delay={0}>
        <ui.Tooltip.Root>
          <ui.Tooltip.Trigger>点赞</ui.Tooltip.Trigger>
          <ui.Tooltip.Portal>
            <ui.Tooltip.Positioner>
              <ui.Tooltip.Popup>已有 3 人点赞</ui.Tooltip.Popup>
            </ui.Tooltip.Positioner>
          </ui.Tooltip.Portal>
        </ui.Tooltip.Root>
      </ui.Tooltip.Provider>,
    );
    expect(screen.queryByText("已有 3 人点赞")).toBeNull();
    screen.getByRole("button", { name: "点赞" }).focus();
    const popup = await screen.findByText("已有 3 人点赞");
    expect(popup.className).toBe(`${prefix}-tooltip__popup`);
  });

  test("Avatar falls back until its image loads", () => {
    const { container } = render(
      <ui.Card.Root>
        <ui.Card.Avatar>
          <ui.Avatar.Root>
            <ui.Avatar.Image src="/avatar.png" alt="柒夜" />
            <ui.Avatar.Fallback>柒</ui.Avatar.Fallback>
          </ui.Avatar.Root>
        </ui.Card.Avatar>
        <ui.Card.Title>标题</ui.Card.Title>
        <ui.Separator />
      </ui.Card.Root>,
    );
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("柒").className).toBe(`${prefix}-avatar__fallback`);
    expect(screen.getByRole("heading", { level: 3, name: "标题" })).toBeTruthy();
    expect(screen.getByRole("separator").className).toBe(`${prefix}-separator`);
    expect(container.querySelectorAll(`.${prefix}-card__avatar`)).toHaveLength(1);
  });
});

describe.each([
  ["ghostly-grove", "gg", ghostlyGrove],
  ["furbobo-gossip", "fg", furboboGossip],
  ["prts", "pr", prts],
] as const)("%s", (_, prefix, ui) => {
  test("Toggle keeps its pressed state", () => {
    render(<ui.Toggle>收藏</ui.Toggle>);
    const toggle = screen.getByRole("button", { name: "收藏", pressed: false });
    expect(toggle.className).toBe(`${prefix}-toggle`);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
  });
});

describe.each([
  ["inter-knot", "ik", interKnot],
  ["prts", "pr", prts],
] as const)("%s", (_, prefix, ui) => {
  test("Switch turns on", () => {
    render(
      <ui.Switch.Root aria-label="夜间模式">
        <ui.Switch.Thumb />
      </ui.Switch.Root>,
    );
    const control = screen.getByRole("switch", { name: "夜间模式" });
    expect(control.className).toBe(`${prefix}-switch`);
    fireEvent.click(control);
    expect(control.getAttribute("aria-checked")).toBe("true");
  });

  test("Progress reports its value", () => {
    render(
      <ui.Progress.Root value={40}>
        <ui.Progress.Label>同步</ui.Progress.Label>
        <ui.Progress.Value />
        <ui.Progress.Track>
          <ui.Progress.Indicator />
        </ui.Progress.Track>
      </ui.Progress.Root>,
    );
    const progress = screen.getByRole("progressbar", { name: "同步" });
    expect(progress.getAttribute("aria-valuenow")).toBe("40");
    expect(progress.querySelectorAll(`.${prefix}-progress__indicator`)).toHaveLength(1);
  });
});

function ResetToast() {
  const { add, toasts } = prts.Toast.useToastManager();
  return (
    <>
      <button onClick={() => add({ title: "已重置", description: "设置已恢复默认" })}>重置</button>
      <prts.Toast.Portal>
        <prts.Toast.Viewport>
          {toasts.map((toast) => (
            <prts.Toast.Root key={toast.id} toast={toast}>
              <prts.Toast.Title />
              <prts.Toast.Description />
              <prts.Toast.Action>撤销</prts.Toast.Action>
              <prts.Toast.Close aria-label="关闭" />
            </prts.Toast.Root>
          ))}
        </prts.Toast.Viewport>
      </prts.Toast.Portal>
    </>
  );
}

describe("prts", () => {
  const prefix = "pr";
  const ui = prts;

  test("Select.Icon draws the UI's chevron unless given children", () => {
    const { container } = render(
      <ui.Select.Root>
        <ui.Select.Trigger>
          <ui.Select.Icon />
          <ui.Select.Icon>▾</ui.Select.Icon>
        </ui.Select.Trigger>
      </ui.Select.Root>,
    );
    const icons = container.querySelectorAll(`.${prefix}-select__icon`);
    expect(icons[0].querySelectorAll(`.${prefix}-chevron[data-direction="down"]`)).toHaveLength(1);
    expect(icons[1].textContent).toBe("▾");
  });

  test("Select commits the chosen item", async () => {
    render(
      <ui.Select.Root items={{ cn: "简体中文", en: "English" }} defaultValue="cn">
        <ui.Select.Trigger aria-label="语言">
          <ui.Select.Value />
        </ui.Select.Trigger>
        <ui.Select.Portal>
          <ui.Select.Positioner>
            <ui.Select.Popup>
              {["cn", "en"].map((value) => (
                <ui.Select.Item key={value} value={value}>
                  <ui.Select.ItemText>{value}</ui.Select.ItemText>
                  <ui.Select.ItemIndicator />
                </ui.Select.Item>
              ))}
            </ui.Select.Popup>
          </ui.Select.Positioner>
        </ui.Select.Portal>
      </ui.Select.Root>,
    );
    const trigger = screen.getByRole("combobox", { name: "语言" });
    expect(trigger.textContent).toBe("简体中文");
    fireEvent.click(trigger);
    const chosen = await screen.findByRole("option", { name: "cn", selected: true });
    expect(chosen.querySelectorAll(`.${prefix}-select__check`)).toHaveLength(1);
    fireEvent.keyDown(chosen, { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("option", { name: "en" }), { key: "Enter" });
    await waitFor(() => expect(trigger.textContent).toBe("English"));
  });

  test("NumberField steps within its bounds", () => {
    render(
      <ui.NumberField.Root defaultValue={1} max={2}>
        <ui.NumberField.Group>
          <ui.NumberField.Decrement />
          <ui.NumberField.Input />
          <ui.NumberField.Increment />
        </ui.NumberField.Group>
      </ui.NumberField.Root>,
    );
    const input = screen.getByRole<HTMLInputElement>("textbox");
    const increase = screen.getByRole<HTMLButtonElement>("button", { name: "Increase" });
    expect(increase.querySelectorAll(`.${prefix}-chevron[data-direction="up"]`)).toHaveLength(1);
    fireEvent.click(increase);
    expect(input.value).toBe("2");
    expect(increase.disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(input.value).toBe("1");
  });

  test("Slider moves by keyboard", () => {
    render(
      <ui.Slider.Root defaultValue={50}>
        <ui.Slider.Value />
        <ui.Slider.Control>
          <ui.Slider.Track>
            <ui.Slider.Indicator />
            <ui.Slider.Thumb aria-label="音量" />
          </ui.Slider.Track>
        </ui.Slider.Control>
      </ui.Slider.Root>,
    );
    fireEvent.keyDown(screen.getByRole("slider", { name: "音量" }), { key: "ArrowRight" });
    expect(screen.getByText("51").className).toBe(`${prefix}-slider__value`);
  });

  test("ToggleGroup keeps one choice", () => {
    render(
      <ui.ToggleGroup defaultValue={["day"]} aria-label="主题">
        <ui.Toggle value="day">日间</ui.Toggle>
        <ui.Toggle value="night">夜间</ui.Toggle>
      </ui.ToggleGroup>,
    );
    expect(screen.getByRole("group", { name: "主题" }).className).toBe(`${prefix}-toggle-group`);
    fireEvent.click(screen.getByRole("button", { name: "夜间" }));
    expect(screen.getByRole("button", { pressed: true }).textContent).toBe("夜间");
  });

  test("Input passes typing to its consumer", () => {
    const typed: string[] = [];
    render(<ui.Input aria-label="代号" onValueChange={(value) => typed.push(value)} />);
    const input = screen.getByRole("textbox", { name: "代号" });
    expect(input.className).toBe(`${prefix}-input`);
    fireEvent.change(input, { target: { value: "普瑞赛斯" } });
    expect(typed).toEqual(["普瑞赛斯"]);
  });

  test("Toast appears from its manager and closes", async () => {
    render(
      <ui.Toast.Provider>
        <ResetToast />
      </ui.Toast.Provider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "重置" }));
    expect((await screen.findByText("设置已恢复默认")).className).toBe(
      `${prefix}-toast__description`,
    );
    fireEvent.click(screen.getByLabelText("关闭"));
    await waitFor(() => expect(screen.queryByText("设置已恢复默认")).toBeNull());
  });
});
