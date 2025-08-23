import { startServer as start_server } from "../../../../http_server.mjs";
import { sendToClient as send_to_client } from "../../../../websocket_server.mjs";
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $stdlib$dict from "../gleam_stdlib/dict.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attribute from "../lustre/lustre/attribute.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import { html } from "../lustre/lustre/element/html.mjs";
import * as $server_component from "../lustre/lustre/server_component.mjs";
import * as $counter from "./counter.mjs";
import {
  Ok,
  toList,
  CustomType as $CustomType,
  makeError,
  bitArraySlice,
  bitArraySliceToInt,
  BitArray as $BitArray,
  List as $List,
  UtfCodepoint as $UtfCodepoint,
} from "./gleam.mjs";

const FILEPATH = "src/app.gleam";

export class CounterSocket extends $CustomType {
  constructor(component, registered) {
    super();
    this.component = component;
    this.registered = registered;
  }
}

export function main() {
  return start_server();
}

export function serve_html() {
  let _pipe = html(
    toList([$attribute.lang("en")]),
    toList([
      $html.head(
        toList([]),
        toList([
          $html.meta(toList([$attribute.charset("utf-8")])),
          $html.meta(
            toList([
              $attribute.name("viewport"),
              $attribute.content("width=device-width, initial-scale=1"),
            ]),
          ),
          $html.title(toList([]), "Lustre Server Component Counter"),
          $server_component.script(),
        ]),
      ),
      $html.body(
        toList([
          $attribute.styles(
            toList([
              ["max-width", "32rem"],
              ["margin", "3rem auto"],
              ["padding", "1rem"],
              ["back,ground-color", "#f5f5f5"],
            ]),
          ),
        ]),
        toList([
          $server_component.element(
            toList([
              $server_component.route("/ws"),
              $server_component.method(new $server_component.WebSocket()),
            ]),
            toList([]),
          ),
        ]),
      ),
    ]),
  );
  return $element.to_document_string(_pipe);
}

export function get_runtime_path() {
  return "/node_modules/lustre/priv/static/lustre-server-component.mjs";
}

export function init_counter_socket(ws) {
  echo("BEGIN `init_counter_socket`", "src/app.gleam", 86);
  let counter_app = $counter.component();
  echo("SUCCEEDED `counter.component()`", "src/app.gleam", 88);
  echo(counter_app, "src/app.gleam", 89);
  let $ = $lustre.start_server_component(counter_app, undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      90,
      "init_counter_socket",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 2699,
        end: 2773,
        pattern_start: 2710,
        pattern_end: 2723
      }
    )
  }
  let component = $[0];
  echo("SUCCEEDED `lustre.start_server_component`", "src/app.gleam", 91);
  let callback = (client_message) => {
    echo("CALLBACK ENTERED", "src/app.gleam", 95);
    let _pipe = client_message;
    let _pipe$1 = $server_component.client_message_to_json(_pipe);
    let _pipe$2 = $json.to_string(_pipe$1);
    return ((_capture) => { return send_to_client(ws, _capture); })(_pipe$2);
  };
  echo("BUILT CALLBACK", "src/app.gleam", 101);
  let result = $server_component.register_callback(callback);
  echo("REGISTERED CALLBACK", "src/app.gleam", 104);
  echo(result, "src/app.gleam", 105);
  let _pipe = result;
  $lustre.send(component, _pipe)
  echo("SENT TO COMPONENT", "src/app.gleam", 109);
  return new CounterSocket(component, true);
}

export function handle_websocket_message(socket, message) {
  let $ = $json.parse(message, $server_component.runtime_message_decoder());
  if ($ instanceof Ok) {
    let runtime_message = $[0];
    echo(
      "RUNTIME MESSAGE PARSED IN `handle_websocket_message`",
      "src/app.gleam",
      118,
    );
    echo(runtime_message, "src/app.gleam", 119);
    $lustre.send(socket.component, runtime_message);
    return socket;
  } else {
    return socket;
  }
}

export function close_counter_socket(socket) {
  let $ = socket.registered;
  if ($) {
    return undefined;
  } else {
    return undefined;
  }
}

function echo(value, file, line) {
  const grey = "\u001b[90m";
  const reset_color = "\u001b[39m";
  const file_line = `${file}:${line}`;
  const string_value = echo$inspect(value);

  if (globalThis.process?.stderr?.write) {
    // If we're in Node.js, use `stderr`
    const string = `${grey}${file_line}${reset_color}\n${string_value}\n`;
    process.stderr.write(string);
  } else if (globalThis.Deno) {
    // If we're in Deno, use `stderr`
    const string = `${grey}${file_line}${reset_color}\n${string_value}\n`;
    globalThis.Deno.stderr.writeSync(new TextEncoder().encode(string));
  } else {
    // Otherwise, use `console.log`
    // The browser's console.log doesn't support ansi escape codes
    const string = `${file_line}\n${string_value}`;
    globalThis.console.log(string);
  }

  return value;
}

function echo$inspectString(str) {
  let new_str = '"';
  for (let i = 0; i < str.length; i++) {
    let char = str[i];
    if (char == "\n") new_str += "\\n";
    else if (char == "\r") new_str += "\\r";
    else if (char == "\t") new_str += "\\t";
    else if (char == "\f") new_str += "\\f";
    else if (char == "\\") new_str += "\\\\";
    else if (char == '"') new_str += '\\"';
    else if (char < " " || (char > "~" && char < "\u{00A0}")) {
      new_str +=
        "\\u{" +
        char.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0") +
        "}";
    } else {
      new_str += char;
    }
  }
  new_str += '"';
  return new_str;
}

function echo$inspectDict(map) {
  let body = "dict.from_list([";
  let first = true;

  let key_value_pairs = [];
  map.forEach((value, key) => {
    key_value_pairs.push([key, value]);
  });
  key_value_pairs.sort();
  key_value_pairs.forEach(([key, value]) => {
    if (!first) body = body + ", ";
    body = body + "#(" + echo$inspect(key) + ", " + echo$inspect(value) + ")";
    first = false;
  });
  return body + "])";
}

function echo$inspectCustomType(record) {
  const props = globalThis.Object.keys(record)
    .map((label) => {
      const value = echo$inspect(record[label]);
      return isNaN(parseInt(label)) ? `${label}: ${value}` : value;
    })
    .join(", ");
  return props
    ? `${record.constructor.name}(${props})`
    : record.constructor.name;
}

function echo$inspectObject(v) {
  const name = Object.getPrototypeOf(v)?.constructor?.name || "Object";
  const props = [];
  for (const k of Object.keys(v)) {
    props.push(`${echo$inspect(k)}: ${echo$inspect(v[k])}`);
  }
  const body = props.length ? " " + props.join(", ") + " " : "";
  const head = name === "Object" ? "" : name + " ";
  return `//js(${head}{${body}})`;
}

function echo$inspect(v) {
  const t = typeof v;
  if (v === true) return "True";
  if (v === false) return "False";
  if (v === null) return "//js(null)";
  if (v === undefined) return "Nil";
  if (t === "string") return echo$inspectString(v);
  if (t === "bigint" || t === "number") return v.toString();
  if (globalThis.Array.isArray(v))
    return `#(${v.map(echo$inspect).join(", ")})`;
  if (v instanceof $List)
    return `[${v.toArray().map(echo$inspect).join(", ")}]`;
  if (v instanceof $UtfCodepoint)
    return `//utfcodepoint(${String.fromCodePoint(v.value)})`;
  if (v instanceof $BitArray) return echo$inspectBitArray(v);
  if (v instanceof $CustomType) return echo$inspectCustomType(v);
  if (echo$isDict(v)) return echo$inspectDict(v);
  if (v instanceof Set)
    return `//js(Set(${[...v].map(echo$inspect).join(", ")}))`;
  if (v instanceof RegExp) return `//js(${v})`;
  if (v instanceof Date) return `//js(Date("${v.toISOString()}"))`;
  if (v instanceof Function) {
    const args = [];
    for (const i of Array(v.length).keys())
      args.push(String.fromCharCode(i + 97));
    return `//fn(${args.join(", ")}) { ... }`;
  }
  return echo$inspectObject(v);
}

function echo$inspectBitArray(bitArray) {
  // We take all the aligned bytes of the bit array starting from `bitOffset`
  // up to the end of the section containing all the aligned bytes.
  let endOfAlignedBytes =
    bitArray.bitOffset + 8 * Math.trunc(bitArray.bitSize / 8);
  let alignedBytes = bitArraySlice(
    bitArray,
    bitArray.bitOffset,
    endOfAlignedBytes,
  );

  // Now we need to get the remaining unaligned bits at the end of the bit array.
  // They will start after `endOfAlignedBytes` and end at `bitArray.bitSize`
  let remainingUnalignedBits = bitArray.bitSize % 8;
  if (remainingUnalignedBits > 0) {
    let remainingBits = bitArraySliceToInt(
      bitArray,
      endOfAlignedBytes,
      bitArray.bitSize,
      false,
      false,
    );
    let alignedBytesArray = Array.from(alignedBytes.rawBuffer);
    let suffix = `${remainingBits}:size(${remainingUnalignedBits})`;
    if (alignedBytesArray.length === 0) {
      return `<<${suffix}>>`;
    } else {
      return `<<${Array.from(alignedBytes.rawBuffer).join(", ")}, ${suffix}>>`;
    }
  } else {
    return `<<${Array.from(alignedBytes.rawBuffer).join(", ")}>>`;
  }
}

function echo$isDict(value) {
  try {
    // We can only check if an object is a stdlib Dict if it is one of the
    // project's dependencies.
    // The `Dict` class is the default export of `stdlib/dict.mjs`
    // that we import as `$stdlib$dict`.
    return value instanceof $stdlib$dict.default;
  } catch {
    // If stdlib is not one of the project's dependencies then `$stdlib$dict`
    // will not have been imported and the check will throw an exception meaning
    // we can't check if something is actually a `Dict`.
    return false;
  }
}

